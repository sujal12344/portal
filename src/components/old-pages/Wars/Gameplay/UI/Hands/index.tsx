import { FC } from 'react';

import type { Gameplay, GameplayTurnState, WarsState } from '$shared/types';

import Hand from '../Hand';
import classes from './Hands.module.sass';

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
