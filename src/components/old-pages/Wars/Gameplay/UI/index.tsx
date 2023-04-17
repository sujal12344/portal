import React, { FC } from 'react';

import type { Gameplay, GameplayTurnState, WarsState } from '$shared/types';
import { WarsStage } from '$shared/enums';

import Matchmaking from './Matchmaking';
import SignGame from './SignGame';
import Hands from './Hands';
import classes from './UI.module.sass';

interface UIProps {
    wars: WarsState;
    gameplayState: Gameplay;
    turnState: GameplayTurnState;
    updateTurnState: (newState: GameplayTurnState) => void;
}
const UI: FC<UIProps> = ({ wars, gameplayState, turnState, updateTurnState }) => (
    <div className={classes.root}>
        <div className={classes.tour_gameplay_2} />
        {/* eslint-disable-next-line no-nested-ternary */}
        {wars.outcome ? (
            <h2>Game over</h2>
        ) : // eslint-disable-next-line no-nested-ternary
        wars.stage === WarsStage.Battle ? (
            <Hands wars={wars} gameplayState={gameplayState} turnState={turnState} updateTurnState={updateTurnState} />
        ) : wars.stage === WarsStage.Sign ? (
            <SignGame />
        ) : (
            <Matchmaking wars={wars} />
        )}
    </div>
);

export default UI;
