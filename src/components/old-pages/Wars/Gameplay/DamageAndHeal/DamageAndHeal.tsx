/* eslint-disable react-hooks/exhaustive-deps */
import { FC, useEffect, useRef, useState } from 'react';

import { Gameplay, GameplayPlayer } from '$shared/types';

import classes from './DamageAndHeal.module.sass';
import RoundFeedback, { RoundFeedbackItem } from '../RoundFeedback';

interface DamageAndHealProps {
    gameplay: Gameplay;
    playerId: string;
    opponentId: string;
    player: GameplayPlayer;
    enemy: GameplayPlayer;
}

const DamageAndHeal: FC<DamageAndHealProps> = ({ gameplay, playerId, opponentId, player, enemy }) => {
    const [feedback, setFeedback] = useState<{ [key: string]: RoundFeedbackItem }>({});
    const [timeout, setTimeout] = useState<number>(0);
    const [healPercentageValue, setHealPercentageValue] = useState<number>(0);
    const receivedDamage = useRef(0);
    const performedDamage = useRef(0);
    const receivedReflectDamage = useRef(0);
    const performedReflectDamage = useRef(0);
    const totalHeal = useRef(0);
    const totalHealEnemy = useRef(0);
    const craziness = useRef(0);
    const performedCraziness = useRef(0);
    const overHeal = useRef(0);
    const performedOverHeal = useRef(0);
    const healPercentage = useRef(0);
    const performedHealPercentage = useRef(0);
    const reverseEnemyActions = useRef(0);
    const performedReverseEnemyActions = useRef(0);

    const calculateEnchantedDamageReduction = (
        damage: number,
        playerAttack: GameplayPlayer,
        playerEnemy: GameplayPlayer,
    ) => {
        let calculation = damage;
        if (playerEnemy?.enchantedProtection && (playerEnemy.turnsFrozen || playerAttack?.poison?.damage > 0)) {
            const reduction = damage * 0.3;
            calculation -= Math.round(reduction * 100) / 100;
        }
        return calculation;
    };

    useEffect(() => {
        const unsubscribeFeedback = RoundFeedback.getFeedbackFromGameplay(gameplay, setFeedback, setTimeout);
        receivedDamage.current = calculateEnchantedDamageReduction(
            RoundFeedback.getRoundDamage(feedback[opponentId]),
            enemy,
            player,
        );
        performedDamage.current = calculateEnchantedDamageReduction(
            RoundFeedback.getRoundDamage(feedback[playerId]),
            player,
            enemy,
        );

        receivedReflectDamage.current = RoundFeedback.getRoundReflectDamage(feedback[playerId]);
        performedReflectDamage.current = RoundFeedback.getRoundReflectDamage(feedback[opponentId]);

        totalHeal.current = RoundFeedback.getRoundHeal(feedback[playerId]);
        totalHeal.current += RoundFeedback.getRoundHealEnemy(feedback[opponentId]);
        if (player?.healPerRound) {
            totalHeal.current += player.healPerRound;
        }

        totalHealEnemy.current = RoundFeedback.getRoundHeal(feedback[opponentId]);
        totalHealEnemy.current += RoundFeedback.getRoundHealEnemy(feedback[playerId]);
        if (enemy?.healPerRound) {
            totalHealEnemy.current += enemy.healPerRound;
        }

        craziness.current = RoundFeedback.getCraziness(feedback[playerId]);
        performedCraziness.current = RoundFeedback.getCraziness(feedback[opponentId]);
        overHeal.current = RoundFeedback.getOverHeal(feedback[playerId]);
        performedOverHeal.current = RoundFeedback.getOverHeal(feedback[opponentId]);
        healPercentage.current = RoundFeedback.getHealPercentage(feedback[playerId]);
        performedHealPercentage.current = RoundFeedback.getHealPercentage(feedback[opponentId]);
        reverseEnemyActions.current = RoundFeedback.getReverseEnemyActions(feedback[opponentId]);
        performedReverseEnemyActions.current = RoundFeedback.getReverseEnemyActions(feedback[playerId]);

        const calculateHealPercentage = healPercentage.current
            ? ((healPercentage.current * 7) / 100) * performedDamage.current
            : 0;

        setHealPercentageValue(calculateHealPercentage);

        return () => {
            if (unsubscribeFeedback) {
                unsubscribeFeedback();
            }

            if (timeout) {
                window.clearTimeout(timeout);
            }
        };
    }, [feedback, gameplay, opponentId, playerId, player, enemy, timeout]);

    return (
        <div>
            {!receivedDamage.current ? null : (
                <div className={`${classes.damage} ${classes.damage_received}`}>
                    {receivedDamage.current?.toFixed(2)}
                </div>
            )}
            {!performedDamage.current ? null : (
                <div className={`${classes.damage} ${classes.damage_performed}`}>
                    {performedDamage.current?.toFixed(2)}
                </div>
            )}
            {!receivedReflectDamage.current ? null : (
                <div className={`${classes.damage} ${classes.damage_reflect_received}`}>
                    {receivedReflectDamage.current}
                </div>
            )}
            {!performedReflectDamage.current ? null : (
                <div className={`${classes.damage} ${classes.damage_reflect_performed}`}>
                    {performedReflectDamage.current}
                </div>
            )}
            {!totalHeal.current ? null : (
                <div className={`${classes.heal} ${classes.heal_received}`}>Self heal: {totalHeal.current}</div>
            )}
            {!totalHealEnemy.current ? null : (
                <div className={`${classes.heal} ${classes.heal_performed}`}>
                    Enemy Healed: {totalHealEnemy.current}
                </div>
            )}
            {!craziness.current ? null : (
                <div className={`${classes.craziness} ${classes.heal_received}`}>
                    Craziness mixes up both players hands
                </div>
            )}
            {!performedCraziness.current ? null : (
                <div className={`${classes.craziness} ${classes.craziness_performed}`}>
                    Craziness mixes up both players hands
                </div>
            )}
            {!overHeal.current ? null : (
                <div className={`${classes.heal} ${classes.heal_received}`}>Overheal: {overHeal.current * 10}</div>
            )}
            {!performedOverHeal.current ? null : (
                <div className={`${classes.damage} ${classes.heal_performed}`}>
                    Enemy Overheal: {overHeal.current * 10}
                </div>
            )}
            {!healPercentage.current ? null : (
                <div className={`${classes.overHealPercentage} ${classes.overHealPercentage_received}`}>
                    Overheal: {healPercentageValue?.toFixed(2)}
                </div>
            )}
            {!performedHealPercentage.current ? null : (
                <div className={`${classes.overHealPercentage} ${classes.overHealPercentage_performed}`}>
                    Enemy healing: {healPercentageValue?.toFixed(2)}
                </div>
            )}
            {!reverseEnemyActions.current ? null : (
                <div className={`${classes.craziness} ${classes.craziness_received}`}>
                    Your enemy&apos;s actions have been reversed
                </div>
            )}
            {!performedReverseEnemyActions.current ? null : (
                <div className={`${classes.craziness} ${classes.craziness_performed}`}>
                    Your actions have been reversed
                </div>
            )}
        </div>
    );
};

export default DamageAndHeal;
