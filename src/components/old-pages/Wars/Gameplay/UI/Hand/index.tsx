import { FC, useMemo, useState } from 'react';

import { calculateDefencePointsCount } from '$shared/domain/gameplay';
import { GameplayActionTarget } from '$shared/enums';
import type { Gameplay, GameplayMove, GameplayTurnState, WarsState } from '$shared/types';

import FarmTitles from '$/services/FarmTitles';
import GameplayService from '$/services/Wars/GameplayService';

import MoveCard from '../../../components/MoveCard';
import classes from './Hand.module.sass';
import cn from 'classnames';

interface HandProps {
    wars: WarsState;
    isOpponent?: boolean;
    gameplayState: Gameplay;
    turnState: GameplayTurnState;
    updateTurnState: (newState: GameplayTurnState) => void;
}

const Hand: FC<HandProps> = ({ wars, gameplayState, turnState, updateTurnState, isOpponent }) => {
    const [selectedCardIdx, setSelectedCardIdx] = useState(-1);
    const playerId = isOpponent ? wars.opponentId : wars.playerId;
    const player = gameplayState.players.get(playerId);
    if (!gameplayState || !playerId || !player) throw new Error();
    const availableMoves = useMemo(
        () =>
            (gameplayState.rounds[gameplayState.currentRound]?.availableMoves.get(playerId)?.moves || []).map(
                (move) => {
                    let id = '';

                    for (let index = 0; index < 2; index++) {
                        id += Math.floor((1 + Math.random()) * 0x10000)
                            .toString(16)
                            .substring(1);
                    }

                    return { ...move, id };
                },
            ),
        [gameplayState.currentRound, gameplayState.rounds, playerId],
    );
    const selectedMove = turnState.selectedMove?.key;
    const { duck } = player;
    const isFrozen = player.turnsFrozen > 0;
    const bonusPoints = player.bonusShield > 0 ? 1 : 0;

    const onClickCard = (move: GameplayMove, idx: number) => {
        if (!move.isFrozen) {
            const newTurnState = GameplayService.getInitialTurnState();
            newTurnState.selectedMove = move;
            move.actions.forEach((action, type) => {
                const points = calculateDefencePointsCount(
                    action.count ? action.count : 0,
                    duck.rarity,
                    duck.achievements.a.length,
                    bonusPoints,
                );
                if (points === 3)
                    newTurnState.targets[type] = [
                        GameplayActionTarget.Up,
                        GameplayActionTarget.Mid,
                        GameplayActionTarget.Down,
                    ];
            });

            updateTurnState(newTurnState);
            setSelectedCardIdx(idx);
        }
    };

    return (
        <div className={classes.wrapper}>
            <div
                className={`${classes.root} ${turnState.time ? classes.disabled : ''} ${
                    isOpponent || isFrozen ? classes.hasOverlay : ''
                }`}
            >
                <div className={classes.cards}>
                    {availableMoves.map((move, idx) => (
                        <MoveCard
                            key={move.id}
                            move={move}
                            onClick={() => onClickCard(move, idx)}
                            active={selectedMove === move.key && selectedCardIdx === idx}
                            bonus={bonusPoints}
                            isFrozen={move.isFrozen || false}
                        />
                    ))}
                </div>
                <div className={classes.info}>
                    <div className={cn(classes.info__farm, classes.info_text)}>{FarmTitles[player.farm]}</div>
                    <div className={cn(classes.info__achievements, classes.info_text)}>
                        {duck.achievements.a.map((achievement) => (
                            <div key={achievement} className={cn(classes.info__achievement, achievement)} />
                        ))}

                        {duck.achievements.a.length > 0 ? (
                            duck.achievements.a.map((achievement) => (
                                <img
                                    key={achievement}
                                    alt={achievement}
                                    src={`/ducks/achievements/${achievement}.png`}
                                    id={achievement}
                                    className={classes.achievement}
                                />
                            ))
                        ) : (
                            <span className={classes.cardText}>No achievements</span>
                        )}
                    </div>
                    <div className={cn(classes.info__stats, classes.info_text)}>
                        <span className={classes.cardText}>
                            {Math.round(duck.rarity)}% rarity {duck.lvl} lvl
                        </span>
                    </div>
                </div>
            </div>
            {isOpponent && <div className={classes.overlay}>This is your opponent’s hand</div>}
        </div>
    );
};

export default Hand;
