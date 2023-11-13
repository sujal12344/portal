import { Gameplay, GameplayAction, GameplayMove, GameplayPlayerMove, GameplayRound } from '$shared/types';
import { GameplayActionTarget, GameplayActionType, GameplayEvents } from '$shared/enums';
import { calculateDamage, calculateHeal } from '$shared/domain/gameplay';

import GameplayService from '$/services/Wars/GameplayService';

export const MOVE_DUMMY: GameplayMove = {
    key: 'dummy',
    actions: new Map<string, GameplayAction>([[GameplayActionType.Dummy, {}]]),
};

export type RoundFeedbackItem = {
    [key in GameplayActionType]?: {
        [key in GameplayActionTarget]?: number;
    };
};

export default class RoundFeedback {
    private static accumulator(
        acc,
        [sessionId, move]: [string, GameplayPlayerMove],
        idx: number,
        array: Array<[string, GameplayPlayerMove]>,
        gameplay: Gameplay,
        round: GameplayRound,
    ) {
        const copyAcc = acc;
        const opponent = array[idx === 0 ? 1 : 0];
        const attack = move.actions.find(({ type }) => type === GameplayActionType.Attack);
        const pierce = move.actions.find(({ type }) => type === GameplayActionType.Piercing_Attack);

        const attackCard: GameplayMove = (round.availableMoves.get(sessionId) as any).moves.find(
            ({ key }) => key === move.moveKey,
        );
        const opponentDefense =
            opponent && opponent[1]?.actions.find(({ type }) => type === GameplayActionType.Defense);
        const opponentDeflect =
            opponent && opponent[1]?.actions.find(({ type }) => type === GameplayActionType.Deflect);

        const feedback: RoundFeedbackItem = {};
        const attacker = gameplay.players.get(sessionId);
        let defenderKey = '';
        gameplay.players.forEach((v, k) => {
            if (k !== sessionId) {
                defenderKey = k;
            }
        });
        const defender = gameplay.players.get(defenderKey);

        if (opponentDeflect === undefined || attacker?.duck.name.endsWith('-JU')) {
            if (attack?.targets) {
                if (!attacker || !defender) {
                    throw new Error();
                }

                let reflectFactor = 0;

                if (opponent && opponent[0]) {
                    const opponentSessionId = opponent[0];
                    const opponentMoveKey = round.playersMoves.get(opponentSessionId);
                    const opponentCard: GameplayMove =
                        (round.availableMoves.get(opponentSessionId) as any).moves.find(
                            ({ key }) => key === opponentMoveKey?.moveKey,
                        ) || MOVE_DUMMY;
                    const opponentReflect = opponentCard.actions.get(GameplayActionType.Reflect);
                    reflectFactor = opponentReflect?.factor ? opponentReflect.factor : 0;
                }

                const factor = attackCard.actions[GameplayActionType.Attack].factor;
                const healFactor = attackCard.actions.get(GameplayActionType.Heal)?.factor ?? 0;
                const healEnemyFactor = attackCard.actions.get(GameplayActionType.HealEnemy)?.factor ?? 0;
                const defended = opponentDefense?.targets || [];

                feedback[GameplayActionType.Attack] = attack.targets.reduce((acc, item) => {
                    const copyAcc = acc;

                    copyAcc[item] =
                        defended.indexOf(item) !== -1 && !pierce
                            ? 0
                            : calculateDamage(
                                  factor,
                                  attacker.duck.rarity,
                                  attacker.bonusDamage,
                                  defender.damagePrevention,
                              ) /
                              (10 / (10 - reflectFactor));
                    return copyAcc;
                }, {} as any);

                if (reflectFactor) {
                    feedback[GameplayActionType.Reflect] = attack.targets.reduce((acc, item) => {
                        const copyAcc = acc;

                        copyAcc[item] =
                            defended.indexOf(item) !== -1 && !pierce
                                ? 0
                                : calculateDamage(
                                      factor,
                                      attacker.duck.rarity,
                                      attacker.bonusDamage,
                                      defender.damagePrevention,
                                  ) /
                                  (10 / reflectFactor);
                        return copyAcc;
                    }, {} as any);
                }

                feedback[GameplayActionType.Heal] = {
                    Heal: calculateHeal(
                        healFactor,
                        attacker.duck.rarity,
                        Math.min(attacker.duck.achievements.a.length, 1),
                        attacker.bonusHeal,
                    ),
                };

                feedback[GameplayActionType.HealEnemy] = {
                    HealEnemy: calculateHeal(
                        healEnemyFactor,
                        attacker.duck.rarity,
                        Math.min(attacker.duck.achievements.a.length, 1),
                        0,
                    ),
                };
            }
        }

        copyAcc[sessionId] = feedback;

        return copyAcc;
    }

    public static getFeedbackFromGameplay(
        gameplay: Gameplay,
        setFeedback: React.Dispatch<
            React.SetStateAction<{
                [key: string]: RoundFeedbackItem;
            }>
        >,
        setTimeout: React.Dispatch<React.SetStateAction<number>>,
    ): any {
        let timeout: number;
        let unsubscribe;

        if (GameplayService.fightRoom && gameplay) {
            unsubscribe = GameplayService.fightRoom.onMessage(GameplayEvents.NEXT_ROUND, (nextRound: number) => {
                const round = gameplay.rounds[nextRound - 1];

                if (round) {
                    const roundPlayerMoves = Array.from(round.playersMoves.entries());
                    const feedbackItem: { [key: string]: RoundFeedbackItem } = roundPlayerMoves.reduce(
                        (acc, [sessionId, move], idx, array) =>
                            RoundFeedback.accumulator(acc, [sessionId, move], idx, array, gameplay, round),
                        {} as any,
                    );

                    setFeedback(feedbackItem);
                }

                timeout = window.setTimeout(() => setFeedback({}), 3000);
                setTimeout(timeout);
            });
        }

        return unsubscribe;
    }

    public static getRoundDamage(feedback: RoundFeedbackItem): number {
        let damage = 0;

        if (feedback) {
            const attackFeedback = feedback.Attack;
            if (attackFeedback) {
                damage = Object.keys(attackFeedback).reduce((acc, t) => acc + attackFeedback[t], 0);
            }
        }

        return damage;
    }

    public static getRoundReflectDamage(feedback: RoundFeedbackItem): number {
        let damage = 0;

        if (feedback) {
            const reflectFeedback = feedback.Reflect;
            if (reflectFeedback) {
                damage = Object.keys(reflectFeedback).reduce((acc, t) => acc + reflectFeedback[t], 0);
            }
        }

        return damage;
    }

    public static getRoundHeal(feedback: RoundFeedbackItem): number {
        let heal = 0;

        if (feedback) {
            const healFeedback = feedback.Heal;
            if (healFeedback) {
                heal = Object.keys(healFeedback).reduce((acc, t) => acc + healFeedback[t], 0);
            }
        }

        return heal;
    }

    public static getRoundHealEnemy(feedback: RoundFeedbackItem): number {
        let heal = 0;

        if (feedback) {
            const healEnemyFeedback = feedback.HealEnemy;
            if (healEnemyFeedback) {
                heal = Object.keys(healEnemyFeedback).reduce((acc, t) => acc + healEnemyFeedback[t], 0);
            }
        }

        return heal;
    }
}
