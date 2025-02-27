import CommonWarsService from '$shared/services/wars';

import MatchModel from '../game/models/match';
import PlayerModel from '../game/models/player';
import { IPlayerType } from '../game/models/player/IPlayerType';
import assetsService from './AssetsService';
import helperService from './HelperService';

// TODO: REMOVE ANY
class BackendWarsService extends CommonWarsService {
    helperService = helperService;

    assetsService = assetsService;

    async getBannedPlayers(): Promise<IPlayerType[]> {
        return PlayerModel.find({ isBanned: true }).exec();
    }

    async getPlayersByIp(ip: string): Promise<IPlayerType[]> {
        return PlayerModel.find({ lastIp: ip }).exec();
    }

    async unbanUser(userAddress: string, gameId: string): Promise<any> {
        return PlayerModel.updateOne(
            {
                address: userAddress,
            },
            {
                isBanned: false,
                [`state.${gameId}.loses`]: 0,
            },
        ).exec();
    }

    async banUser(userAddress: string, gameId: string): Promise<any> {
        return PlayerModel.updateOne(
            {
                address: userAddress,
            },
            {
                isBanned: true,
                [`state.${gameId}.wins`]: 0,
                [`state.${gameId}.winsFactor`]: 0,
            },
        ).exec();
    }

    async getLastXGames(userAddress: string, limit = 200): Promise<any> {
        //Last 2 weeks
        const ms = 10 * 7 * 24 * 60 * 60 * 1000;
        const dateToGet = Date.now() - ms;
        return MatchModel.aggregate([
            {
                $match: {
                    'match.startedAt': {
                        $gt: dateToGet,
                    },
                },
            },
            {
                $project: {
                    currentRound: '$match.currentRound',
                    finishedAt: '$match.finishedAt',
                    //rounds: '$match.rounds',

                    players: {
                        $objectToArray: '$match.players',
                    },
                    winner: '$match.winner',
                },
            },
            {
                $match: {
                    players: {
                        $elemMatch: {
                            'v.id': userAddress,
                        },
                    },
                },
            },
            {
                $sort: {
                    finishedAt: -1,
                },
            },
            {
                $limit: limit,
            },
        ]).exec();
    }

    async getRoundsByWinner(winner: string): Promise<any> {
        return MatchModel.aggregate([
            {
                $match: {
                    'match.winner': winner,
                },
            },
            {
                $project: {
                    rounds: '$match.rounds',
                },
            },
        ]).exec();
    }
}

const warsService = new BackendWarsService();

export default warsService;
