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
    const receivedDamage = useRef(0);
    const performedDamage = useRef(0);
    const receivedReflectDamage = useRef(0);
    const performedReflectDamage = useRef(0);
    const totalHeal = useRef(0);
    const totalHealEnemy = useRef(0);

    useEffect(() => {
        const unsubscribeFeedback = RoundFeedback.getFeedbackFromGameplay(gameplay, setFeedback, setTimeout);
        receivedDamage.current = RoundFeedback.getRoundDamage(feedback[opponentId]);
        performedDamage.current = RoundFeedback.getRoundDamage(feedback[playerId]);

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
                <div className={`${classes.damage} ${classes.damage_received}`}>{receivedDamage.current}</div>
            )}
            {!performedDamage.current ? null : (
                <div className={`${classes.damage} ${classes.damage_performed}`}>{performedDamage.current}</div>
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
        </div>
    );
};

export default DamageAndHeal;
