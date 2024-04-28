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

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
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

                const crazinessFactor = attackCard.actions.get(GameplayActionType.Craziness)?.factor ?? 0;
                const overHealFactor = attackCard.actions.get(GameplayActionType.Over_Heal)?.factor ?? 0;
                const healPercentageFactor = attackCard.actions.get(GameplayActionType.Heal_Percentage)?.factor ?? 0;
                const reverseEnemyActionsFactor =
                    attackCard.actions.get(GameplayActionType.Reverse_Enemy_Actions)?.factor ?? 0;

                const ultimateFocusFactor = attackCard.actions.get(GameplayActionType.Ultimate_Focus)?.factor ?? 0;

                feedback[GameplayActionType.Attack] = attack.targets.reduce((acc, item) => {
                    const copyAcc = acc;

                    copyAcc[item] =
                        defended.indexOf(item) !== -1 && !pierce
                            ? 0
                            : calculateDamage(
                                  factor,
                                  attacker.duck.rarity,
                                  attacker.bonusDamage,
                                  attacker.ultimateFocus.limitRounds > 0 ? attacker.ultimateFocus.value : 0,
                                  defender.damagePrevention,
                              ) /
                              (10 / (10 - reflectFactor));
                    return copyAcc;
                }, {});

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
                                      attacker.ultimateFocus.limitRounds > 0 ? attacker.ultimateFocus.value : 0,
                                      defender.damagePrevention,
                                  ) /
                                  (10 / reflectFactor);
                        return copyAcc;
                    }, {});
                }

                feedback[GameplayActionType.Heal] = {
                    Heal: calculateHeal(healFactor, attacker.bonusHeal),
                };

                feedback[GameplayActionType.HealEnemy] = {
                    HealEnemy: calculateHeal(healEnemyFactor, 0),
                };

                feedback[GameplayActionType.Craziness] = {
                    Craziness: crazinessFactor,
                };

                feedback[GameplayActionType.Over_Heal] = {
                    Over_Heal: overHealFactor,
                };

                feedback[GameplayActionType.Heal_Percentage] = {
                    Heal_Percentage: healPercentageFactor,
                };

                feedback[GameplayActionType.Reverse_Enemy_Actions] = {
                    Reverse_Enemy_Actions: reverseEnemyActionsFactor,
                };

                feedback[GameplayActionType.Ultimate_Focus] = {
                    Ultimate_Focus: ultimateFocusFactor,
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
    ) {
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
                        {},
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

    public static getOverHeal(feedback: RoundFeedbackItem): number {
        let heal = 0;

        if (feedback) {
            const healFeedback = feedback.Over_Heal;
            if (healFeedback) {
                heal = Object.keys(healFeedback).reduce((acc, t) => acc + healFeedback[t], 0);
            }
        }

        return heal;
    }

    public static getHealPercentage(feedback: RoundFeedbackItem): number {
        let heal = 0;

        if (feedback) {
            const healFeedback = feedback.Heal_Percentage;
            if (healFeedback) {
                heal = Object.keys(healFeedback).reduce((acc, t) => acc + healFeedback[t], 0);
            }
        }

        return heal;
    }

    public static getCraziness(feedback: RoundFeedbackItem): number {
        let craziness = 0;

        if (feedback) {
            const crazinessFeedback = feedback.Craziness;
            if (crazinessFeedback) {
                craziness = Object.keys(crazinessFeedback).reduce((acc, t) => acc + crazinessFeedback[t], 0);
            }
        }
        return craziness;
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

    public static getReverseEnemyActions(feedback: RoundFeedbackItem): number {
        let action = 0;

        if (feedback) {
            const actionFeedback = feedback.Reverse_Enemy_Actions;
            if (actionFeedback) {
                action = Object.keys(actionFeedback).reduce((acc, t) => acc + actionFeedback[t], 0);
            }
        }

        return action;
    }
}
