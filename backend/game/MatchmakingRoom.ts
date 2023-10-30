/* eslint-disable no-underscore-dangle */
import http from 'http';
import { Client, matchMaker, Room } from '@colyseus/core';

import { MatchmakingMessage } from '$shared/enums';
import { isAddress } from '$shared/domain/guards';

import MatchmakingRoomSchema from './MatchmakingRoomSchema';
import { verifyAuthentication } from '../middlewares/authGuard';
import DuckModel from './models/duck';
import GameModel from './models/game';
import PlayerModel from './models/player';
import { basicLog } from '$shared/services/log';

export default class MatchmakingRoom extends Room<MatchmakingRoomSchema> {
    private readonly _playersQueue = new Map<string, IPlayerQueueItem>();

    public onCreate(_options: any): void | Promise<any> {
        this.setState(new MatchmakingRoomSchema());
        this.setSimulationInterval(this.createGames, 4_000);
    }

    public async onAuth(client: Client, options: any, _request?: http.IncomingMessage): Promise<any> {
        try {
            const address = verifyAuthentication(options.s, options.k, options.t);
            const ip = _request.headers['cf-connecting-ip'];
            const ip2 = _request.socket.remoteAddress;
            const country = _request.headers['cf-ipcountry'];

            console.log(`Address: ${address}  Ip1: ${ip} Ip2: ${ip2} Country: ${country}`);
            console.log(_request.headers);

            if (!isAddress(address)) throw new Error('authentication failed');

            return { address, ip: ip || ip2, country };
        } catch (e) {
            console.error(e);
            throw e;
        }
    }

    public async onJoin(
        client: Client,
        options?: any,
        auth?: { address: string; ip: string; country: string },
    ): Promise<void> {
        try {
            const playerDuck = await DuckModel.GetRentedDuck(auth.address);

            if (!auth.address || !playerDuck) throw new Error('invalid join params');

            const gameDocument = await GameModel.findOne({ _id: options.fightId, isActive: true }, { _id: true })
                .lean()
                .exec();

            if (!gameDocument) throw new Error('invalid game id');

            const playerDocument = await PlayerModel.findOne(
                { address: auth.address },
                { isBanned: true, [`state.${gameDocument._id}`]: true },
            )
                .lean()
                .exec();
            if (playerDocument && playerDocument.isBanned) {
                console.log('Banned player tried to join the game!', auth.address);
                throw new Error('Banned player not allowed to join!');
            }

            const playerFarmContract = playerDocument?.state[gameDocument._id].selectedFarm;

            this._playersQueue.set(client.sessionId, {
                client,
                ip: auth.ip,
                country: auth.country,
                options,
                gameId: gameDocument._id,
                address: auth.address,
                sessionId: client.sessionId,
                farmContract: playerFarmContract,
            });
        } catch (e) {
            console.error(e);
            throw e;
        }
    }

    public onLeave(client: Client, _consented?: boolean): void | Promise<any> {
        this._playersQueue.delete(client.sessionId);
    }

    private createGames = async (): Promise<void> => {
        basicLog(`NUMBER OF PLAYERS IN MATCHMAKINGROOM QUEUE: ${this._playersQueue.size}`);
        basicLog('PLAYERS IN QUEUE:', [...this._playersQueue.entries()].map((player) => player[1].address).join(', '));

        for await (const [sessionId, player] of this._playersQueue) {
            if (player.opponentFound) continue;
            for await (const [nextSessionId, nextPlayer] of this._playersQueue) {
                if (nextPlayer.opponentFound || sessionId === nextSessionId) continue;
                // TODO: potentially refactor to select different farm opponents first, then select own farm opponents
                // decide after seeing if this has positive impact on player count
                // if (process.env.NODE_ENV === 'production' && player.farmContract === nextPlayer.farmContract) continue;

                await this.createGame([player, nextPlayer]).catch(console.error);
                break;
            }
        }
    };

    private async createGame(players: IPlayerQueueItem[]): Promise<void> {
        players.forEach((player) => {
            // eslint-disable-next-line no-param-reassign
            player.opponentFound = true;
            this._playersQueue.delete(player.sessionId);
        });

        const room = await matchMaker.createRoom('FightRoom', {
            fightId: players[0].gameId,
            players: players.map(({ address }) => address),
            secret: 'from_matchmaking',
        });

        for await (const player of players) {
            await matchMaker.reserveSeatFor(room, player.options).then((reservation) => {
                player.client.send(MatchmakingMessage.OPPONENT_FOUND, { reservation });
            });
        }

        // basicLog(`ROOM ${room.roomId} | ${players.map(({ address }) => address).join(',')}`);
    }
}

interface IPlayerQueueItem {
    client: Client;
    ip: string;
    country: string;
    options: any;
    gameId: string;
    address: string;
    sessionId: string;
    farmContract: string;
    opponentFound?: boolean;
}
