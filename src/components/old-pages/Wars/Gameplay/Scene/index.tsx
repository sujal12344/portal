import React, { FC } from 'react';

import type { Gameplay, GameplayTurnState, WarsState } from '$shared/types';

import classes from './Scene.module.sass';
import HUD from './HUD';

interface SceneProps {
    wars: WarsState;
    currentRound: number;
    gameplayState: Gameplay;
    turnState: GameplayTurnState;
    updateTurnState: (turnState: GameplayTurnState) => void;
}

const Scene: FC<SceneProps> = ({ wars, gameplayState, turnState, updateTurnState, currentRound }) => (
    <div className={classes.root}>
        <div className={classes.inner}>
            <HUD
                wars={wars}
                turnState={turnState}
                currentRound={currentRound}
                gameplayState={gameplayState}
                updateTurnState={updateTurnState}
            />
        </div>
    </div>
);

export default Scene;
