import React, { FC } from 'react';

import type { WarsState, Gameplay, GameplayTurnState } from '$shared/types';

import classes from './Hands.module.sass';
import Hand from '../Hand';

interface HandsProps {
    wars: WarsState;
    gameplayState: Gameplay;
    turnState: GameplayTurnState;
    updateTurnState: (newState: GameplayTurnState) => void;
}
const Hands: FC<HandsProps> = ({ wars, gameplayState, turnState, updateTurnState }) => (
    <div className={classes.root}>
        <Hand wars={wars} gameplayState={gameplayState} turnState={turnState} updateTurnState={updateTurnState} />
        <Hand
            isOpponent
            wars={wars}
            gameplayState={gameplayState}
            turnState={turnState}
            updateTurnState={updateTurnState}
        />
    </div>
);

export default Hands;
