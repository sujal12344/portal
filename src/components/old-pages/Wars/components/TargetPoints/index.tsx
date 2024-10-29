import { FC, ReactElement, useEffect, useState } from 'react';

import { calculateDefencePointsCount } from '$shared/domain/gameplay';
import { GameplayActionTarget, GameplayActionType } from '$shared/enums';
import type { Gameplay, GameplayAction, GameplayPlayer, GameplayTurnState } from '$shared/types';

import RoundFeedback, { RoundFeedbackItem } from '../../Gameplay/RoundFeedback';
import classes from './TargetPoints.module.sass';

const attackTargets: GameplayActionTarget[] = [
    GameplayActionTarget.Up,
    GameplayActionTarget.Mid,
    GameplayActionTarget.Down,
];

interface TargetPointsProps {
    player: GameplayPlayer;
    turnState: GameplayTurnState;
    gameplay: Gameplay;
    updateTurnState: (turnState: GameplayTurnState) => void;
    type: GameplayActionType.Attack | GameplayActionType.Defense;
    playerId;
}

function getCount(
    type: GameplayActionType.Attack | GameplayActionType.Defense,
    moveAction: GameplayAction,
    player: GameplayPlayer,
): number {
    let count = 0;

    if (type === GameplayActionType.Defense) {
        count = calculateDefencePointsCount(
            moveAction?.count || 0,
            player.duck.rarity,
            player.duck.achievements.a.length,
            player.bonusShield,
        );
    } else {
        count = moveAction?.count || 0;
    }

    return count;
}

function getAttackFeedback(target: GameplayActionTarget, feedback: RoundFeedbackItem): ReactElement | undefined {
    const attackFeedback = feedback?.Attack;
    let feedbackElement: ReactElement | undefined;

    if (attackFeedback && attackFeedback.hasOwnProperty(target)) {
        if (attackFeedback[target]) {
            feedbackElement = <div className={`${classes.feedback} ${classes.feedback__attack}`} />;
        } else {
            feedbackElement = <div className={`${classes.feedback} ${classes.feedback__defense}`} />;
        }
    }

    return feedbackElement;
}

const TargetPoints: FC<TargetPointsProps> = ({ player, type, turnState, updateTurnState, gameplay, playerId }) => {
    const [feedback, setFeedback] = useState<{ [key: string]: RoundFeedbackItem }>({});
    const [timeout, setTimeout] = useState<number>(0);
    const moveAction: GameplayAction = turnState.selectedMove?.actions[type];
    const count = getCount(type, moveAction, player);
    const selectedTargets = turnState.targets[type] as GameplayActionTarget[];
    const selectedMap: { [key: string]: void } = selectedTargets.reduce((acc, item) => {
        const accCopy = acc;
        accCopy[item] = void 0;
        return accCopy;
    }, {});

    function onClick(target: GameplayActionTarget): void {
        if (moveAction) {
            const newTargets = selectedMap.hasOwnProperty(target)
                ? selectedTargets.filter((item) => item !== target)
                : [...selectedTargets, target];

            if (newTargets.length > count) {
                newTargets.length = count;
            }

            const newTurnState = { ...turnState };
            newTurnState.targets[type] = newTargets;
            updateTurnState(newTurnState);
        }
    }

    useEffect(() => {
        const unsubscribeFeedback = RoundFeedback.getFeedbackFromGameplay(gameplay, setFeedback, setTimeout);

        return () => {
            if (unsubscribeFeedback) {
                unsubscribeFeedback();
            }

            if (timeout) {
                window.clearTimeout(timeout);
            }
        };
    }, [feedback, gameplay, timeout]);

    return (
        <div className={`${classes.root} ${classes[type]} ${turnState.time ? classes.disabled : ''}`}>
            <div className={classes.info}>
                <div className={classes.count}>{count - selectedTargets.length}</div>
                <div className={classes.icon} />
            </div>
            <div className={classes.targets}>
                {attackTargets.map((target) => (
                    <button
                        key={target}
                        type="button"
                        onClick={() => onClick(target)}
                        className={`${classes.target} ${selectedMap.hasOwnProperty(target) ? classes.selected : ''}`}
                    >
                        {getAttackFeedback(target, feedback[playerId])}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default TargetPoints;
