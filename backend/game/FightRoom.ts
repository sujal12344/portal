import http from 'http';
import { Client, Delayed, Room } from '@colyseus/core';
import type {
    Gameplay,
    GameplayAction,
    GameplayAvailableMoves,
    GameplayMove,
    GameplayPlayer,
    GameplayTransactionType,
    GameplayTurnState,
} from '$shared/types';
import { isAddress } from '$shared/domain/guards';
import { calculateDamage, calculateDefencePointsCount, calculateHeal } from '$shared/domain/gameplay';
import { MAX_ROUND, ROUND_DURATION, SIGN_GAME_TIMEOUT } from '$shared/constants';
import { GameplayActionType, GameplayEvents, WarsSignError } from '$shared/enums';
import { shuffle } from '$shared/utils';
import { getCardsByGene, MOVE_DUMMY } from './cards';
import FightGameplaySchema, {
    AvailableMovesSchema,
    GameplayMoveSchema,
    GameplayPlayerMoveSchema,
    GameplayPlayerSchema,
    GameplayRoundResultSchema,
    GameplayRoundSchema,
    Poison,
} from './FightGameplaySchema';
import { CycledCollection } from './CycledCollection';
import PlayerModel, { IPlayerDocument } from './models/player';
import GameModel, { IGameDocument } from './models/game';
import MatchModel from './models/match';
import SignGameService from './SignGameService';
import PlayersOnline from './meta/PlayersOnline';
import DuckModel, { IDuckDocument } from './models/duck';
import { verifyAuthentication } from '../middlewares/authGuard';
import lapService from '../services/LapService';
import { setCacheData } from '../../backend/cache';
// import { basicLog } from '$shared/services/log/logging';

interface Player {
    model: GameplayPlayer;
    sessionId: string;
    move: GameplayPlayerMoveSchema;
}

export default class FightRoom extends Room<FightGameplaySchema> {
    maxClients = 2;

    gameDocument: IGameDocument;

    playersMovesDecks: Map<string, CycledCollection<GameplayMove>>;

    finishRoundTimeout: Delayed;

    isSignStage = false;

    isTestRoom = false;

    hasOpponentBeenSuspended = false;

    isConnectionProblem = false;

    transactions: GameplayTransactionType[];

    winnerEarned = 0;

    isMatchingProcessStarted = false;

    MAX_ROUND_POISON = 6;

    async onCreate(options: any): Promise<void> {
        // basicLog('ON CREATE START');

        try {
            if (options.secret !== 'from_matchmaking') {
                throw new Error('Invalid fightroom secret, illegal create attempt detected');
            }

            this.isTestRoom = !!options.isTestRoom;
            this.clock.start();
            this.setPatchRate(null);
            this.setState(new FightGameplaySchema(this.roomId));
            this.setSimulationInterval(() => {}, 1000);
            this.gameDocument = await GameModel.findOne({ _id: options.fightId, isActive: true }, { _id: true }).exec();
            if (!this.gameDocument) {
                throw new Error(`Game ${options.fightId} is not active`);
            }

            this.clock.setTimeout(() => {
                if (this.state.players.size < 2) {
                    this.isConnectionProblem = true;
                    this.clients.forEach(async (client) => {
                        client.leave(4444, 'The opponent did not connect');
                    });
                }
            }, 61_000);

            // basicLog('ON CREATE FINISHED');
        } catch (e) {
            console.error('Error occurred in onCreate', e);
            throw e;
        }
    }

    async onAuth(client: Client, options: any, _request: http.IncomingMessage): Promise<boolean> {
        // basicLog('ON AUTH START');
        const address = verifyAuthentication(options.s, options.k, options.t);

        try {
            if (!options.fightId) {
                throw new Error('Missing fightroom fightId, invalid authentication attempt');
            }
            if (!isAddress(address)) {
                throw new Error(`Invalid address: ${address}, invalid authentication attempt`);
            }
            if (this.state.players.has(client.sessionId)) {
                throw new Error(
                    `Player already in fightroom by sessionId: ${client.sessionId}, invalid authentication attempt`,
                );
            }
            if (Array.from(this.state.players.values()).some(({ id }) => id === address)) {
                throw new Error(`Player already in fightroom by address: ${address}, invalid authentication attempt`);
            }

            // basicLog('ON AUTH FINISHED');
            return true;
        } catch (e) {
            console.error('Error occurred in onAuth', e);
            throw e;
        }
    }

    async onJoin(client: Client, options?: any, _auth?: any): Promise<void> {
        // basicLog('ON JOIN START');

        try {
            if (this.state.players.size >= 2) {
                throw new Error('Fightroom is already full');
            }

            const address = verifyAuthentication(options.s, options.k, options.t);
            if (!isAddress(address)) {
                throw new Error(`Invalid address: ${address}, invalid join attempt`);
            }

            // basicLog(`Player joined ${address}`, this.roomId);
            const playerDuck = await DuckModel.GetRentedDuck(address);
            if (!playerDuck) {
                throw new Error(`Player ${address} has no duck, invalid join attempt`);
            }
            const dbPlayer = await PlayerModel.findOne(
                { address },
                // eslint-disable-next-line no-underscore-dangle
                { [`state.${this.gameDocument._id}`]: true },
            ).exec();
            // eslint-disable-next-line no-underscore-dangle
            const playerFarm = dbPlayer.state[this.gameDocument._id].selectedFarm;
            this.state.players[client.sessionId] = new GameplayPlayerSchema(address, playerFarm, playerDuck);
            await PlayersOnline.incr();
            if (this.state.players.size === 2 && !this.isMatchingProcessStarted) {
                this.isMatchingProcessStarted = true;
                if (this.isTestRoom) {
                    this.startGame();
                } else {
                    await this.lock();
                    this.isSignStage = true;
                    this.waitForSign().then(
                        () => {
                            this.startGame();
                        },
                        () => {
                            this.onSignError(WarsSignError.Timeout);
                        },
                    );
                }
            }
            // basicLog('ON JOIN FINISHED');
        } catch (e) {
            console.error('Error occurred in onJoin', e);
            throw e;
        }
    }

    async waitForSign(): Promise<void> {
        this.broadcastPatch();
        this.broadcast(GameplayEvents.WAIT_FOR_SIGN);
        let unsubscribe: any;
        const waitPromise = new Promise<void>((resolve, reject) => {
            this.transactions = new Array<GameplayTransactionType>();
            unsubscribe = this.onMessage(GameplayEvents.SIGNED, (client, txData) => {
                const player = this.state.players.get(client.sessionId);
                if (!player.signed) {
                    if (SignGameService.checkTransactionIsValid(this.state, txData.transaction)) {
                        player.signed = true;
                        this.transactions.push(txData.transaction);
                        if (this.transactions.length === 2) {
                            SignGameService.signTransactions(
                                this.roomId,
                                this.transactions,
                                txData.unHashedPlayersData,
                            ).then(
                                () => resolve(),
                                () => reject(),
                            );
                        }
                    } else {
                        console.error(
                            `Player ${
                                this.state.players.get(client.sessionId)?.id
                            } has invalid sign data in waitForSign`,
                        );
                    }
                }
            });
        });
        const timeoutPromise = new Promise<void>((resolve, reject) =>
            this.clock.setTimeout(() => {
                reject();
            }, SIGN_GAME_TIMEOUT),
        );
        await Promise.race([waitPromise, timeoutPromise]);

        if (unsubscribe) {
            unsubscribe();
        }
    }

    async signGameOver(): Promise<void> {
        const state: Gameplay = this.state;
        this.onMessage(GameplayEvents.SIGNED, (client, txData) => {
            if (!SignGameService.checkTransactionIsValid(state, txData.transaction)) {
                throw new Error(
                    `Player ${this.state.players.get(client.sessionId)?.id} has invalid sign data in signGameOver`,
                );
            }
            SignGameService.signGameOverTransaction(state.id, txData.transaction, txData.unHashedPlayersData);
        });
    }

    async onSignError(signError: WarsSignError): Promise<void> {
        let message = '';

        // Unnecessary logic for now, but might be useful later
        // let addressMatch: string | undefined;
        // this.transactions.forEach((transaction) => {
        //     addressMatch = transaction.publicKeys.find((key) => {
        //         const addressFromPublicKey = address({ publicKey: key });
        //         return addressFromPublicKey === playerAddress;
        //     });
        // });

        if (signError === WarsSignError.NotSigned) {
            message = "Your opponent didn't sign the game, please try finding a new game.";
        } else {
            message =
                'The signing process timed out, the game has not been mutually signed during this time. Please try finding a new game.';
        }

        this.broadcastPatch();
        this.broadcast(GameplayEvents.SIGN_ERROR, message);
    }

    async onLeaveActiveGame(playerAddress: string): Promise<void> {
        const message = 'Your opponent left the game, please try finding a new game.';
        this.hasOpponentBeenSuspended = true;
        await setCacheData(`SUSPENDED_${playerAddress}`, Date.now(), 30 * 60_000);
        console.log(`SUSPENDED ${playerAddress} for ${30 * 60_000} ms`);
        this.broadcastPatch();
        this.broadcast(GameplayEvents.LEFT_GAME_IN_PROGRESS, message);
    }

    async onLeave(client: Client): Promise<void> {
        // basicLog('ON LEAVE START');
        await PlayersOnline.decr();
        const player = this.state.players.get(client.sessionId);
        if (player) {
            await DuckModel.UnlockDuck(player.duck.assetId, player.id).catch((e) =>
                console.error('Error occurred in UnlockDuck', e),
            );
            if (this.isSignStage) {
                await this.onSignError(WarsSignError.NotSigned);
            } else {
                // eslint-disable-next-line no-lonely-if
                if (!this.hasOpponentBeenSuspended && !this.state.winner && !this.isConnectionProblem) {
                    await this.onLeaveActiveGame(player.id);
                }

                // if (!consented || this.state.players.size === 2 || this.state.winner) {
                //     try {
                //         const reconnectedClient = await this.allowReconnection(client, ROUND_DURATION);
                //         this.broadcastPatch();
                //         if (this.state?.winner) {
                //             reconnectedClient.send(GameplayEvents.GAME_OVER, { winner: this.state.winner });
                //         } else {
                //             reconnectedClient.send(GameplayEvents.START_GAME, this.state.startedAt);
                //             await PlayersOnline.incr();
                //         }
                //     } catch (e) {
                //         console.error('ON_LEAVE', e);
                //     }
                // } else {
                //     setTimeout(() => this.onLeaveActiveGame());
                // }
            }
        }
        // basicLog('ON LEAVE FINISHED');
    }

    onDispose(): void {
        // basicLog(`DISPOSED FIGHTROOM: ${this.gameDocument.id}`);
    }

    startGame(): void {
        this.isSignStage = false;
        this.playersMovesDecks = this.initPlayerMovesDeck();
        this.state.startedAt = Date.now();
        this.nextRound(null);

        if (!this.isTestRoom) {
            this.onMessage(GameplayEvents.MAKE_TURN, (client: Client, turnState: GameplayTurnState) =>
                this.makeTurnHandler(client, turnState),
            );
            this.broadcastPatch();
            this.broadcast(GameplayEvents.START_GAME, this.state.startedAt);
        }
    }

    nextRound(players?: { player1: Player; player2: Player; round: GameplayRoundSchema }): void {
        this.state.currentRound = this.state.rounds?.length || 0;
        const round = new GameplayRoundSchema();
        const prevRound = this.state.currentRound > 0 ? this.state.rounds[this.state.currentRound - 1] : null;
        const performCrazinessResponse = players
            ? this.performCraziness(players.player1, players.round) ||
              this.performCraziness(players.player2, players.round)
            : false;
        this.playersMovesDecks.forEach((deck, playerId) => {
            const player = this.state.players.get(playerId);
            round.availableMoves.set(
                playerId,
                new AvailableMovesSchema(
                    deck,
                    playerId,
                    player.cardTurnsFrozen,
                    prevRound,
                    performCrazinessResponse,
                ) as unknown as GameplayAvailableMoves,
            );
            round.results.set(playerId, new GameplayRoundResultSchema());
        });

        const roundDuration = this.state.currentRound === 0 ? ROUND_DURATION + 10e3 : ROUND_DURATION;
        round.finishIn = Date.now() + roundDuration;
        this.finishRoundTimeout = this.clock.setTimeout(() => {
            this.finishRoundTimeout = null;
            this.calculateRound();
        }, roundDuration);
        this.state.rounds.push(round);
    }

    initPlayerMovesDeck(): Map<string, CycledCollection<GameplayMove>> {
        const deck = new Map<string, CycledCollection<GameplayMove>>();
        this.state.players.forEach((player, sessionId) => {
            deck.set(sessionId, new CycledCollection(shuffle(getCardsByGene(player.duck))));
        });
        return deck;
    }

    tryGetMove(client: Client, turnState: GameplayTurnState): GameplayMove {
        try {
            const round = this.state.rounds[this.state.currentRound];
            const availableMoves = round.availableMoves.get(client.sessionId).moves;
            const selectedMove =
                availableMoves.find(({ key }) => key === turnState.selectedMove.key) ||
                new GameplayMoveSchema(MOVE_DUMMY);
            if (round.playersMoves.has(client.sessionId)) {
                throw new Error('Turn already made');
            }
            const player = this.state.players.get(client.sessionId);
            const isValid = Array.from(selectedMove?.actions.entries()).every(([actionType, actionData]) =>
                actionType === GameplayActionType.Defense
                    ? turnState?.targets[actionType]?.length ===
                      calculateDefencePointsCount(
                          actionData.count || 0,
                          player.duck.rarity,
                          player.duck.achievements.a.length,
                          player.bonusShield,
                      )
                    : actionData.count === turnState?.targets[actionType]?.length,
            );

            return isValid ? selectedMove : void 0;
        } catch (e) {
            console.error('Error occurred in tryGetMove', e);
            return void 0;
        }
    }

    makeTurnHandler(client: Client, turnState: GameplayTurnState): void {
        const move = this.tryGetMove(client, turnState);
        if (move) {
            const round = this.state.rounds[this.state.currentRound];
            round.playersMoves.set(client.sessionId, new GameplayPlayerMoveSchema(move, turnState));

            if (round.playersMoves.size === 2) {
                this.calculateRound();
            }
        }
    }

    getPlayersFromState(round: GameplayRoundSchema): Player[] {
        const players = Array.from(this.state.players.entries()).map(([sessionId, model]) => ({
            model,
            sessionId,
            move: round.playersMoves.get(sessionId),
        }));
        return players;
    }

    canPlayerMove(player: Player): boolean {
        const canMove = player.move && !player.model.turnsFrozen;
        return canMove;
    }

    isPlayerJackpotDuck(player: Player): boolean {
        return player.model.duck.name.endsWith('-JU');
    }

    selectMoveByKey(player: Player, round: GameplayRoundSchema): GameplayMove {
        if (!player || !player.move) {
            return new GameplayMoveSchema(MOVE_DUMMY);
        }

        const availableMoves = round.availableMoves.get(player.sessionId)?.moves;

        if (!availableMoves) {
            return new GameplayMoveSchema(MOVE_DUMMY);
        }

        const selectedMove = availableMoves.find(({ key }) => key === player.move?.moveKey);

        if (!selectedMove) {
            return new GameplayMoveSchema(MOVE_DUMMY);
        }

        return selectedMove;
    }

    canPlayerDeflect(attacker: Player, defender: Player, round: GameplayRoundSchema): boolean {
        let canDeflect = false;
        if (this.canPlayerMove(defender)) {
            const selectedMove = this.selectMoveByKey(defender, round);
            canDeflect = selectedMove?.actions.get(GameplayActionType.Deflect) && !this.isPlayerJackpotDuck(attacker);
        }
        return canDeflect;
    }

    performBonusShields(player: Player, round: GameplayRoundSchema): Player {
        const copyPlayer = player;
        const selectedMove = this.selectMoveByKey(player, round);
        const bonusShieldAction = selectedMove?.actions.get(GameplayActionType.Bonus_Shield);
        if (bonusShieldAction) {
            const factor = bonusShieldAction?.factor || 0;
            copyPlayer.model.bonusShield += factor;
        }
        return copyPlayer;
    }

    performBonusHeal(player: Player): Player {
        const copyPlayer = player;
        if (copyPlayer.model.healPerRound > 0) {
            const healPerRound = copyPlayer.model.healPerRound;
            copyPlayer.model.hp = Math.min(copyPlayer.model.max_hp, copyPlayer.model.hp + healPerRound);
        }
        return copyPlayer;
    }

    perfomReduceEffect(effect: number, reduceEffect: { value: number; limitRounds: number }): number {
        return reduceEffect.limitRounds > 0 ? reduceEffect.value * effect : effect;
    }

    performFreeze(attacker: Player, defender: Player, round: GameplayRoundSchema): Player {
        const copyDefender = defender;
        const selectedMove = this.selectMoveByKey(attacker, round);
        const freezeAction = selectedMove?.actions.get(GameplayActionType.Freeze);
        copyDefender.model.turnsFrozen +=
            this.perfomReduceEffect(freezeAction?.factor, copyDefender.model.reduceEffect) || 0;
        return copyDefender;
    }

    performFreezeCard(attacker: Player, defender: Player, round: GameplayRoundSchema): Player {
        const copyDefender = defender;
        const selectedMove = this.selectMoveByKey(attacker, round);
        const freezeAction = selectedMove?.actions.get(GameplayActionType.Freeze_Card);
        if (freezeAction) {
            copyDefender.model.cardTurnsFrozen += freezeAction?.factor || 0;
        }
        return copyDefender;
    }

    performHeals(attacker: Player, defender: Player, round: GameplayRoundSchema): any[] {
        const copyAttacker = attacker;
        const copyDefender = defender;
        const copyRound = round;
        const selectedMove = this.selectMoveByKey(attacker, round);
        const healAction = selectedMove?.actions.get(GameplayActionType.Heal);
        const healEnemyAction = selectedMove?.actions.get(GameplayActionType.HealEnemy);

        if (healAction) {
            const heal = calculateHeal(healAction.factor, attacker.model.bonusHeal);
            const realHeal = Math.min(attacker.model.max_hp - attacker.model.hp, heal);
            copyAttacker.model.hp = Math.min(attacker.model.max_hp, attacker.model.hp + heal);

            if (realHeal > 0) {
                copyRound.results.get(attacker.sessionId).Heal = `${realHeal}`;
            } else {
                copyRound.results.get(attacker.sessionId).Heal = 'NULL';
            }
        }
        if (healEnemyAction) {
            const heal = calculateHeal(healEnemyAction.factor, 0);
            const realHeal = Math.min(defender.model.max_hp - defender.model.hp, heal);
            copyDefender.model.hp = Math.min(defender.model.max_hp, defender.model.hp + heal);

            if (realHeal > 0) {
                copyRound.results.get(attacker.sessionId).HealEnemy = `${realHeal}`;
            } else {
                copyRound.results.get(attacker.sessionId).HealEnemy = 'NULL';
            }
        }

        return [copyAttacker, copyDefender, copyRound];
    }

    calculateWeightedDamage(
        attacker: Player,
        attackAction: GameplayAction,
        reflectOpponentAction: GameplayAction,
        overHealAction: GameplayAction,
        healPercentageAction: GameplayAction,
        notBlockedAttacks: number,
        ultimateFocusValue: number,
        damagePrevention: number,
        defender: GameplayPlayer,
    ): number[] {
        let factor = 0;
        let damage = 0;
        let reflectDamage = 0;
        let overHeal = 0;
        let healPercentage = 0;
        if (reflectOpponentAction) {
            if (reflectOpponentAction.factor) {
                factor = reflectOpponentAction.factor;
            }
            reflectDamage =
                (calculateDamage(
                    attackAction.factor,
                    attacker.model.duck.rarity,
                    ultimateFocusValue,
                    attacker.model.bonusDamage,
                    damagePrevention,
                ) *
                    notBlockedAttacks) /
                (10 / factor);
        }
        damage =
            (calculateDamage(
                attackAction.factor,
                attacker.model.duck.rarity,
                attacker.model.bonusDamage,
                ultimateFocusValue,
                damagePrevention,
            ) *
                notBlockedAttacks) /
            (10 / (10 - factor));

        if (overHealAction) {
            if (overHealAction.factor) {
                factor = overHealAction.factor;
            }
            const valueOverHeal = factor * 10;
            const calculateOverheal = damage - valueOverHeal;
            damage = Math.max(calculateOverheal, 0);
            overHeal = damage > 0 ? 0 : Math.abs(calculateOverheal);
        }

        if (healPercentageAction) {
            const valueHeal = (healPercentageAction.factor * 7) / 100;
            healPercentage = damage * valueHeal;
        }
        const { enchantedProtection, turnsFrozen } = defender;
        if (enchantedProtection && (turnsFrozen || attacker.model?.poison?.damage > 0)) {
            const reduction = damage * 0.3;
            damage -= Math.round(reduction * 100) / 100;
        }
        return [damage, reflectDamage, overHeal, healPercentage];
    }

    performRoundingHealth(attacker: Player): any {
        const copyAttacker = attacker;
        copyAttacker.model.hp = Math.max(0, attacker.model.hp);
        return copyAttacker;
    }

    removeUltimateFocus(attacker: Player): Player {
        const copyAttacker = attacker;
        if (copyAttacker.model.ultimateFocus.limitRounds > 0) copyAttacker.model.ultimateFocus.limitRounds -= 1;
        if (copyAttacker.model.ultimateFocus.limitRounds === 0) {
            copyAttacker.model.ultimateFocus.value = 0;
        }
        return copyAttacker;
    }

    performUltimateFocus(attacker: Player, round: GameplayRoundSchema): Player {
        const copyAttacker = attacker;
        const selectedMove = this.selectMoveByKey(attacker, round);
        const ultimateFocusAction = selectedMove?.actions.get(GameplayActionType.Ultimate_Focus);
        if (ultimateFocusAction) {
            const factor = Number(ultimateFocusAction.factor) * 10 || 0;
            copyAttacker.model.ultimateFocus.limitRounds += 2;
            copyAttacker.model.ultimateFocus.value += factor;
        }
        return copyAttacker;
    }

    valuePoison(quantiy: number[]): number {
        if (!quantiy?.length) return 6;
        if (quantiy?.length === 1) return 10;
        return 12;
    }

    performPoison(attacker: Player, defender: Player, round: GameplayRoundSchema): Player {
        const copyAttacker = attacker;
        const selectedMove = this.selectMoveByKey(attacker, round);
        const poisonAction = selectedMove?.actions.get(GameplayActionType.Poison);
        if (poisonAction && copyAttacker?.model) {
            const poison = copyAttacker.model.poison;
            const quantity = poison.rounds;
            const damage = this.valuePoison(poison.quantity);

            const newPoison = new Poison();
            newPoison.damage = damage;
            newPoison.rounds = this.MAX_ROUND_POISON;
            newPoison.quantity = [...poison.quantity, quantity];

            copyAttacker.model.poison = newPoison;
        }

        return copyAttacker;
    }

    performCraziness(player: Player, round: GameplayRoundSchema): boolean {
        if (!player || !round) {
            return false;
        }

        const selectedMovePlayer = this.selectMoveByKey(player, round);

        const crazinessActionPlayer = selectedMovePlayer?.actions.get(GameplayActionType.Craziness);

        if (crazinessActionPlayer) {
            return true;
        }
        return false;
    }

    reverseActions(target: string): string {
        if (target === 'Mid') return 'Down';
        if (target === 'Up') return 'Mid';
        return 'Up';
    }

    performReverseEnemyActions(player: Player): Player {
        const copyPlayer = player;
        const movesAttack = [];
        const movesDefense = [];
        player.move?.actions.forEach((action) => {
            if (action.type === 'Attack') {
                action?.targets.forEach((target) => movesAttack.push(this.reverseActions(target)));
            } else {
                action?.targets.forEach((target) => movesDefense.push(this.reverseActions(target)));
            }
        });

        copyPlayer.move.actions.find(({ type }) => type === 'Attack').targets = movesAttack;
        copyPlayer.move.actions.find(({ type }) => type === 'Defense').targets = movesDefense;
        return copyPlayer;
    }

    calculateDamagePoison(attacker: Player, defender: Player, round: GameplayRoundSchema): Player {
        const copyDefender = defender;
        const copyAttacker = attacker;
        const poison = copyAttacker?.model?.poison;
        const defenderPoison = copyDefender?.move?.actions.find(({ type }) => type === 'Defense')?.targets?.length >= 3;

        const selectedMove = this.selectMoveByKey(defender, round);
        const reduceEffectAction = selectedMove?.actions.get(GameplayActionType.Reduce_Effect);
        const healDefender = selectedMove?.actions.get(GameplayActionType.Heal);
        const loveDefender = selectedMove?.actions.get(GameplayActionType.Love);

        if (reduceEffectAction && poison.rounds > 0) {
            const calculateEffect = Math.floor(poison.rounds / 2);
            const calculateDamage = poison.damage / 2;
            poison.damage = calculateEffect < 1 ? 1 : calculateDamage;
            poison.rounds = calculateEffect < 1 ? 1 : calculateEffect;
        }

        if (healDefender) {
            const damage = poison.damage;
            poison.damage = damage > 1 ? damage - 1 : damage;
        }

        if (poison.rounds > 0 && !defenderPoison && !this.isPlayerJackpotDuck(defender) && !loveDefender) {
            const reduceEffect = copyDefender.model.reduceEffect.limitRounds > 0 ? 2 : 1;
            const damage = poison.damage / reduceEffect;
            const { enchantedProtection } = copyDefender.model;
            if (enchantedProtection) {
                const reduction = damage * 0.3;
                copyDefender.model.hp -= damage - Math.round(reduction * 100) / 100;
            } else {
                copyDefender.model.hp -= damage;
            }
        }
        if (poison?.rounds > 0) {
            const lastValue = poison.quantity[poison.quantity.length - 1];
            if (lastValue && (lastValue === poison.rounds || lastValue < poison.rounds)) {
                const reduceDamage = poison.damage === 12 ? 10 : 6;
                poison.quantity.pop();
                const newPoison = new Poison();
                newPoison.damage = poison.damage === 6 ? 6 : reduceDamage;
                newPoison.rounds = poison.rounds;
                newPoison.quantity = poison.quantity;

                copyAttacker.model.poison = newPoison;
            }
        }
        if (copyDefender.model.poison.rounds) {
            copyDefender.model.poison.rounds -= 1;
        }

        //  const { enchantedProtection } = copyDefender.model;
        // if (enchantedProtection) {
        //    const reduction = copyAttacker.model.poison.damage * 0.3;
        //    copyAttacker.model.poison.damage -= Math.round(reduction * 100) / 100;
        // }

        return copyDefender;
    }

    performAttacks(attacker: Player, defender: Player, round: GameplayRoundSchema): any[] {
        let copyAttacker = attacker;
        const copyDefender = defender;
        const copyRound = round;
        const selectedMoveAttacker = this.selectMoveByKey(attacker, round);
        const attackAction = selectedMoveAttacker?.actions.get(GameplayActionType.Attack);
        const pierceAction = selectedMoveAttacker?.actions.get(GameplayActionType.Piercing_Attack);
        const reverseEnemyActions = selectedMoveAttacker?.actions.get(GameplayActionType.Reverse_Enemy_Actions);
        let reflectOpponentAction: GameplayAction;
        let overHealAction: GameplayAction;
        let healPercentageAction: GameplayAction;

        if (defender.move) {
            const selectedMoveDefender = this.selectMoveByKey(defender, round);
            reflectOpponentAction = selectedMoveDefender?.actions.get(GameplayActionType.Reflect);
            overHealAction = selectedMoveDefender?.actions.get(GameplayActionType.Over_Heal);
        }

        if (attacker.move) {
            const selectedMoveAttacker = this.selectMoveByKey(attacker, round);
            healPercentageAction = selectedMoveAttacker?.actions.get(GameplayActionType.Heal_Percentage);
        }

        if (attackAction) {
            const attackPlayerAction = attacker.move?.actions.find(({ type }) => type === GameplayActionType.Attack);
            const defenseOpponentAction =
                defender.move && defender.move?.actions.find(({ type }) => type === GameplayActionType.Defense);
            const playerAttackTargets = attackPlayerAction?.targets || [];
            const opponentDefenseTargets = defenseOpponentAction?.targets || [];
            const notBlockedAttacks = pierceAction
                ? playerAttackTargets.length
                : playerAttackTargets.filter((target) => opponentDefenseTargets.indexOf(target) === -1).length;

            if (notBlockedAttacks) {
                const ultimateFocusValue =
                    attacker.model.ultimateFocus.limitRounds > 0 ? attacker.model.ultimateFocus.value : 0;
                const [damage, reflectDamage, overHeal, healPercentage] = this.calculateWeightedDamage(
                    attacker,
                    attackAction,
                    reflectOpponentAction,
                    overHealAction,
                    healPercentageAction,
                    notBlockedAttacks,
                    ultimateFocusValue,
                    defender.model.damagePrevention,
                    copyDefender?.model,
                );

                copyDefender.model.hp = defender.model.hp - damage;
                const maxHpDefender = copyDefender.model.max_hp;
                const maxHpAttacker = copyAttacker.model.max_hp;
                copyDefender.model.hp += copyDefender.model.hp + overHeal < maxHpDefender ? overHeal : 0;

                copyAttacker.model.hp += copyAttacker.model.hp + healPercentage < maxHpAttacker ? healPercentage : 0;
                copyRound.results.get(attacker.sessionId).Attack = `${damage}`;

                copyAttacker.model.hp = attacker.model.hp - reflectDamage;
                copyRound.results.get(defender.sessionId).Attack = `${reflectDamage}`;
            } else {
                copyRound.results.get(attacker.sessionId).Attack = 'NULL';
            }
        }

        this.performPoison(attacker, defender, round);
        if (reverseEnemyActions) {
            copyAttacker = this.performReverseEnemyActions(defender);
        }

        return [copyAttacker, copyDefender, copyRound];
    }

    subtractRoundEffects(player1: Player, player2: Player): Player[] {
        const copyPlayer1 = player1;
        const copyPlayer2 = player2;

        if (copyPlayer1.model.turnsFrozen) {
            copyPlayer1.model.turnsFrozen -= 1;
        }

        if (copyPlayer2.model.turnsFrozen) {
            copyPlayer2.model.turnsFrozen -= 1;
        }

        if (copyPlayer1.model.bonusShield) {
            copyPlayer1.model.bonusShield -= 1;
        }

        if (copyPlayer2.model.bonusShield) {
            copyPlayer2.model.bonusShield -= 1;
        }

        if (copyPlayer1.model.cardTurnsFrozen) {
            copyPlayer1.model.cardTurnsFrozen -= 1;
        }

        if (copyPlayer2.model.cardTurnsFrozen) {
            copyPlayer2.model.cardTurnsFrozen -= 1;
        }
        if (copyPlayer1.model.reduceEffect.limitRounds) {
            copyPlayer1.model.reduceEffect.limitRounds -= 1;
        }

        if (copyPlayer2.model.reduceEffect.limitRounds) {
            copyPlayer2.model.reduceEffect.limitRounds -= 1;
        }
        return [copyPlayer1, copyPlayer2];
    }

    isGameOver(): boolean {
        const gameOver =
            this.state.currentRound >= MAX_ROUND || Array.from(this.state.players.values()).some(({ hp }) => hp <= 0);
        return gameOver;
    }

    setWinner(player1: Player, player2: Player): void {
        if (player1.model.hp > player2.model.hp) {
            this.state.winner = player1.sessionId;
        } else if (player1.model.hp < player2.model.hp) {
            this.state.winner = player2.sessionId;
        } else {
            // eslint-disable-next-line no-lonely-if
            if (player1.model.duck.issueHeight > player2.model.duck.issueHeight) {
                this.state.winner = player2.sessionId;
            } else if (player1.model.duck.issueHeight < player2.model.duck.issueHeight) {
                this.state.winner = player1.sessionId;
            } else {
                this.state.winner = 'NOBODY';
            }
        }
    }

    endGame(player1: Player, player2: Player): void {
        this.setWinner(player1, player2);
        this.state.finishedAt = Date.now();
        if (!this.isTestRoom) {
            this.saveMatch()
                .then(async () => {
                    await this.signGameOver().catch((e) => console.error('Error signing GameOver:', e));
                    this.broadcastPatch();
                    this.broadcast(GameplayEvents.GAME_OVER, {
                        winner: this.state.winner,
                        winnerEarned: this.winnerEarned,
                    });
                    this.clock.setTimeout(() => this.disconnect(), 60e3);
                })
                .catch((e) => console.error('Error saving match:', e));
        }
    }

    applyMissedMoves(player1: Player, player2: Player): void {
        [player1, player2].forEach((player) => {
            if (!player.move) {
                const client = this.clients.find(({ sessionId }) => sessionId === player.sessionId);
                if (client) {
                    client.send(GameplayEvents.MISSED_MOVE, { currentRound: this.state.currentRound });
                }
            }
        });
    }

    startNextRound(player1: Player, player2: Player, round: GameplayRoundSchema): void {
        if (!this.isTestRoom) {
            this.broadcastPatch();
        }
        this.nextRound({ player1, player2, round });

        if (!this.isTestRoom) {
            this.broadcastPatch();
            this.broadcast(GameplayEvents.NEXT_ROUND, this.state.currentRound);
        }

        this.applyMissedMoves(player1, player2);
    }

    calculateRound(): void {
        if (this.finishRoundTimeout) {
            this.finishRoundTimeout.clear();
        }

        let round = this.state.rounds[this.state.currentRound];
        let [player1, player2] = this.getPlayersFromState(round);
        [player1, player2] = this.subtractRoundEffects(player1, player2);

        player1 = this.removeUltimateFocus(player1);
        player2 = this.removeUltimateFocus(player2);

        const canPlayer1Deflect = this.canPlayerDeflect(player2, player1, round);
        const canPlayer2Deflect = this.canPlayerDeflect(player1, player2, round);
        const canPlayer1Move = this.canPlayerMove(player1);
        const canPlayer2Move = this.canPlayerMove(player2);

        player1 = this.performUltimateFocus(player1, round);
        player2 = this.performUltimateFocus(player2, round);

        player1 = this.calculateDamagePoison(player2, player1, round);
        player2 = this.calculateDamagePoison(player1, player2, round);

        console.log('PLAYER 1', player1.model.hp);
        console.log('PLAYER 2', player2.model.hp);

        if (canPlayer1Move && !canPlayer2Deflect) {
            [player1, player2, round] = this.performHeals(player1, player2, round);
            [player1, player2, round] = this.performAttacks(player1, player2, round);

            if (!this.isPlayerJackpotDuck(player2)) {
                player2 = this.performFreeze(player1, player2, round);
                player2 = this.performFreezeCard(player1, player2, round);
            }

            player1 = this.performBonusShields(player1, round);
        }

        if (canPlayer2Move && !canPlayer1Deflect) {
            [player2, player1, round] = this.performHeals(player2, player1, round);
            [player2, player1, round] = this.performAttacks(player2, player1, round);

            if (!this.isPlayerJackpotDuck(player1)) {
                player1 = this.performFreeze(player2, player1, round);
                player1 = this.performFreezeCard(player2, player1, round);
            }

            player2 = this.performBonusShields(player2, round);
        }

        player1 = this.performBonusHeal(player1);
        player2 = this.performBonusHeal(player2);

        player1 = this.performRoundingHealth(player1);
        player2 = this.performRoundingHealth(player2);

        round.finishedAt = Date.now();

        if (this.isGameOver()) {
            this.endGame(player1, player2);
        } else {
            this.startNextRound(player1, player2, round);
        }
    }

    async buildUpdatePlayerPromise(
        playerDoc: IPlayerDocument,
        key: string,
        playerEarned: number,
        playerWinsFactor: number,
    ): Promise<void> {
        PlayerModel.updateMany(
            {
                [`state.${this.gameDocument.id}.loses`]: { $gt: 10 },
                [`state.${this.gameDocument.id}.wins`]: { $exists: false },
            },
            { isBanned: true },
        )
            .exec()
            .catch((e) => console.error('Error banning players:', e));

        return playerDoc
            .updateOne({
                $inc: {
                    [`state.${this.gameDocument.id}.${key}`]: 1,
                    [`state.${this.gameDocument.id}.earned`]: playerEarned,
                    [`state.${this.gameDocument.id}.winsFactor`]: playerWinsFactor,
                },
            })
            .exec()
            .catch((e) => console.error('Error updating playerDoc:', e));
    }

    async buildUpdateDuckPromise(
        duckDoc: IDuckDocument,
        key: string,
        duckEarned: number,
        duckWinsFactor: number,
    ): Promise<void> {
        return duckDoc
            .updateOne({
                $inc: {
                    [`stats.${this.gameDocument.id}.${key}`]: 1,
                    [`stats.${this.gameDocument.id}.games`]: 1,
                    [`stats.${this.gameDocument.id}.earned`]: duckEarned,
                    [`stats.${this.gameDocument.id}.winsFactor`]: duckWinsFactor,
                },
            })
            .exec()
            .catch((e) => console.error('Error updating duckDoc:', e));
    }

    async buildUpdateGamePromise(
        playerId: string,
        roundFactorIdx: number,
        winsFactor: number,
        playerIsWinner: boolean,
        playerEarned: number,
    ): Promise<any> {
        const selectedFarmKey = `state.${this.gameDocument.id}.selectedFarm`;
        const player = await PlayerModel.findOne(
            { address: playerId },
            { [selectedFarmKey]: true },
            { lean: true },
        ).exec();
        const farmContract = player.state[this.gameDocument.id].selectedFarm;
        return GameModel.updateOne(
            { _id: this.gameDocument.id },
            {
                $inc: {
                    [`winsFactors.${roundFactorIdx}`]: winsFactor,
                    [`farmsStats.${farmContract}.games`]: 1,
                    [`farmsStats.${farmContract}.wins`]: playerIsWinner ? 1 : 0,
                    [`farmsStats.${farmContract}.earned`]: playerEarned,
                },
            },
        )
            .exec()
            .catch((e) => console.error('Error updating GameModel:', e));
    }

    async buildCreateMatchPromise(): Promise<any> {
        return MatchModel.create({
            match: this.state.toJSON(),
            gameId: this.gameDocument.id,
            winnerEarned: this.winnerEarned,
            _gv: 1,
        }).catch((e) => console.error('Error creating MatchModel:', e));
    }

    async buildMatchRelatedPromises(game: IGameDocument): Promise<Array<Promise<any>>> {
        return Array.from(this.state.players.entries()).map(async ([sessionId, player]) => {
            const roundFactorIdx = Math.round(Date.now() / (30 * 60e3));
            const gameWinsFactor = game.winsFactors[roundFactorIdx] || 0;
            const gameBudget = game.budget / 12;
            const [playerDoc, duckDoc] = await Promise.all([
                PlayerModel.FindOrCreate(player.id, { state: false }),
                DuckModel.findOne({ assetId: player.duck.assetId }, { stats: false }).exec(),
            ]);
            let key: string;
            let playerIsWinner = false;
            let winsFactor = 0;
            let playerEarned = 0;
            let duckEarned = 0;
            let playerWinsFactor = 0;
            let duckWinsFactor = 0;

            if (this.state.winner === sessionId) {
                key = 'wins';
                playerIsWinner = true;
            } else if (this.state.winner === 'NOBODY') {
                key = 'draw';
            } else {
                key = 'loses';
            }

            if (playerIsWinner) {
                duckWinsFactor = duckDoc.lvl;
                winsFactor += duckWinsFactor;
                duckEarned = lapService.calculatePrize(
                    game.base,
                    game.coefficient,
                    game.subSum,
                    gameBudget,
                    gameWinsFactor + winsFactor,
                    duckDoc.lvl,
                );
                playerWinsFactor = duckDoc.lvl;
                winsFactor += playerWinsFactor;
                playerEarned = lapService.calculatePrize(
                    game.base,
                    game.coefficient,
                    game.subSum,
                    gameBudget,
                    gameWinsFactor + winsFactor,
                    duckDoc.lvl,
                );
                this.winnerEarned = playerEarned;
            }

            return [
                this.buildUpdatePlayerPromise(playerDoc, key, playerEarned, playerWinsFactor),
                this.buildUpdateDuckPromise(duckDoc, key, duckEarned, duckWinsFactor),
                this.buildUpdateGamePromise(player.id, roundFactorIdx, winsFactor, playerIsWinner, playerEarned),
            ];
        });
    }

    async saveMatch(): Promise<void> {
        if (this.state.winner !== 'NOBODY') {
            await GameModel.updateOne(
                { _id: this.gameDocument.id },
                {
                    $inc: { wins: 1 },
                },
            ).exec();
        }

        const game = await GameModel.findOne(
            { _id: this.gameDocument.id },
            {
                base: true,
                coefficient: true,
                subSum: true,
                budget: true,
                wins: true,
                winsFactors: true,
                winsFactor: true,
            },
            { lean: true },
        ).exec();

        const promises = await this.buildMatchRelatedPromises(game);
        await Promise.all([...promises, this.buildCreateMatchPromise()]);
    }
}
