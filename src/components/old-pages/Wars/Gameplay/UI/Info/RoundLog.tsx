import React, { FC } from 'react';
import { Trans } from 'react-i18next';

import type { GameplayPlayerMove, GameplayRound, GameplayRoundResult, WarsState } from '$shared/types';
import { GameplayActionType } from '$shared/enums';

import classes from '../UI.module.sass';

type valType = {
    val: string;
};
interface RoundLogProps {
    t: (string, vale: valType | undefined) => string;
    idx: number;
    wars: WarsState;
    round: GameplayRound;
    isCurrent: boolean;
}
const RoundLog: FC<RoundLogProps> = ({ idx, round, wars, isCurrent, t }) => {
    const playerMove = round.playersMoves.get(wars.playerId);
    const opponentMove = round.playersMoves.get(wars.opponentId);
    const playerResults = round.results.get(wars.playerId) as GameplayRoundResult;
    const opponentResults = round.results.get(wars.opponentId) as GameplayRoundResult;
    const summary = getRoundSummary(
        playerMove as GameplayPlayerMove,
        opponentMove as GameplayPlayerMove,
        playerResults,
        opponentResults,
        t,
    );

    return (
        <div className={classes.info__round}>
            <h4>Round {idx + 1}</h4>
            {summary.length === 0 ? (
                <p>
                    <Trans i18nKey={isCurrent ? 'fight.wait_for_moves' : 'fight.moves_skipped'} />
                </p>
            ) : (
                <ul>
                    {summary.map((item) => (
                        <li key={item.text} className={classes[`log_${item.type}`]}>
                            {item.text}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default RoundLog;

function getRoundSummary(
    playerMove: GameplayPlayerMove,
    opponentMove: GameplayPlayerMove,
    playerResults: GameplayRoundResult,
    opponentResults: GameplayRoundResult,
    t: (string, vale?: valType | undefined) => string,
): Array<{ type?: string; text: string }> {
    const summary = new Array<{ type?: string; text: string }>();
    const attackAction = playerMove && playerMove.actions.find(({ type }) => type === GameplayActionType.Attack);
    const defenseAction = playerMove && playerMove.actions.find(({ type }) => type === GameplayActionType.Defense);
    const opponentAttackAction =
        opponentMove && opponentMove.actions.find(({ type }) => type === GameplayActionType.Attack);
    const opponentDefenseAction =
        opponentMove && opponentMove.actions.find(({ type }) => type === GameplayActionType.Defense);

    if (playerResults.Heal) {
        if (playerResults.Heal === 'NULL')
            summary.push({
                type: GameplayActionType.Heal,
                text: t('fight.result_heal_try'),
            });
        else
            summary.push({
                type: GameplayActionType.Heal,
                text: t('fight.result_heal', { val: playerResults.Heal }),
            });
    }

    if (opponentResults.HealEnemy) {
        if (opponentResults.HealEnemy === 'NULL') summary.push({ text: t('fight.result_healed_try') });
        else
            summary.push({
                text: t('fight.result_healed', { val: opponentResults.HealEnemy }),
            });
    }

    if (opponentResults.Heal) {
        if (opponentResults.Heal === 'NULL') summary.push({ text: t('fight.result_opponent_heal_try') });
        else
            summary.push({
                text: t('fight.result_opponent_heal', { val: opponentResults.Heal }),
            });
    }

    if (playerResults.HealEnemy) {
        if (playerResults.HealEnemy === 'NULL') summary.push({ text: t('fight.result_heal_enemy_try') });
        else
            summary.push({
                text: t('fight.result_heal_enemy', { val: playerResults.HealEnemy }),
            });
    }

    if (playerResults.Attack) {
        if (playerResults.Attack === 'NULL') summary.push({ text: t('fight.result_attack_try') });
        else
            summary.push({
                text: t('fight.result_attack', { val: playerResults.Attack }),
            });

        if (attackAction && attackAction.targets?.length) {
            let text = t(`fight.result_attack_targets`, { val: attackAction.targets.join(', ') });
            if (opponentDefenseAction?.targets?.length) {
                const blocked = attackAction.targets.filter(
                    (aTarget) => opponentDefenseAction.targets?.indexOf(aTarget) !== -1,
                );
                if (blocked.length)
                    text += ` ${t(`fight.result_attack_targets_blocked`, {
                        val: blocked.join(', '),
                    })}`;
            }
            summary.push({ text });
        }
    }

    if (opponentResults.Attack) {
        if (opponentResults.Attack === 'NULL') summary.push({ text: t('fight.result_attacked_try') });
        else
            summary.push({
                text: t('fight.result_attacked', { val: opponentResults.Attack }),
            });

        if (opponentAttackAction && opponentAttackAction.targets?.length) {
            let text = t(`fight.result_opponent_attack_targets`, {
                val: opponentAttackAction.targets.join(', '),
            });
            if (defenseAction?.targets?.length) {
                const blocked = opponentAttackAction.targets.filter(
                    (aTarget) => defenseAction.targets?.indexOf(aTarget) !== -1,
                );
                if (blocked.length)
                    text += ` ${t(`fight.result_opponent_attack_targets_blocked`, {
                        val: blocked.join(', '),
                    })}`;
            }
            summary.push({ text });
        }
    }

    return summary;
}
