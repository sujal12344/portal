/* eslint-disable react-hooks/exhaustive-deps */
import React, { FC, ReactElement, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

import { GameplayEvents, WarsStage } from '$shared/enums';
import type { GameplayTurnState, WarsState } from '$shared/types';

import GameplayService from '$/services/Wars/GameplayService';
import { endGame, initGameplay } from '$/store/actions/wars.actions';
import { authSelector } from '$/store/selectors';
import warsSelector from '$/store/selectors/wars.selectors';

import Result from '../Result';
import classes from './Gameplay.module.sass';
import { MOVE_DUMMY } from './RoundFeedback';
import Scene from './Scene';
import UI from './UI';
import useGameplayState from './useGameplayState';
// import Base from '$/components/layout/Base';

type GameData = {
    winner: string | null;
    winnerEarned?: number | null;
};

const Gameplay: FC = () => {
    const dispatch = useDispatch();
    const [currentRound, setCurrentRound] = useState(0);
    const [turnState, setTurnState] = useState<GameplayTurnState>(GameplayService.getInitialTurnState());
    const wars = useSelector(warsSelector);
    const auth = useSelector(authSelector);
    const gameplayState = useGameplayState();
    const getPlayer = (wars: WarsState) => gameplayState?.players[wars.playerId];

    function defineCtaAction(): string {
        let cta = '';

        if (turnState.time) {
            cta = 'fight.turn_made';
        } else if (!turnState.selectedMove) {
            cta = 'fight.choose_move';
        } else if (GameplayService.checkTurnIsValid(turnState, getPlayer(wars))) {
            cta = 'fight.make_turn';
        } else {
            cta = 'fight.choose_targets';
        }

        return cta;
    }

    const updateTurnState = (newState: GameplayTurnState): void => {
        setTurnState(newState);
    };

    const makeTurn = async () => {
        if (!GameplayService.checkTurnIsValid(turnState, getPlayer(wars)) || turnState.time) return;
        updateTurnState({
            ...turnState,
            time: Date.now(),
        });

        await GameplayService.makeTurn(turnState);
    };

    const makeFrozenTurn = async () => {
        if (GameplayService.checkIsFrozen(getPlayer(wars))) {
            turnState.selectedMove = MOVE_DUMMY;
            updateTurnState({
                ...turnState,
                time: Date.now(),
            });
        }

        await GameplayService.makeTurn(turnState);
    };

    const nextRound = () => {
        setCurrentRound(gameplayState.currentRound);
        setTurnState(GameplayService.getInitialTurnState());
    };

    function defineButtonContent(): ReactElement | null {
        let buttonContent: ReactElement | null = null;

        if (gameplayState?.currentRound || wars.stage >= WarsStage.Battle || turnState.selectedMove) {
            if (currentRound !== gameplayState.currentRound || wars.outcome) {
                buttonContent = (
                    <button type="button" className={classes.makeTurn} onClick={nextRound}>
                        <Trans i18nKey="fight.next_round" />
                    </button>
                );
            } else if (GameplayService.checkIsFrozen(getPlayer(wars))) {
                buttonContent = (
                    <button
                        type="button"
                        className={classes.makeTurn}
                        onClick={makeFrozenTurn}
                        disabled={!!turnState.time}
                    >
                        <Trans
                            i18nKey={
                                GameplayService.frozenTurns(getPlayer(wars)) === 1
                                    ? 'fight.frozen_one'
                                    : 'fight.frozen_multiple'
                            }
                        />
                    </button>
                );
            } else {
                buttonContent = (
                    <button
                        type="button"
                        className={classes.makeTurn}
                        onClick={makeTurn}
                        disabled={!GameplayService.checkTurnIsValid(turnState, getPlayer(wars)) || !!turnState.time}
                    >
                        <Trans i18nKey={defineCtaAction()} />
                    </button>
                );
            }
        }

        return buttonContent;
    }

    function definePageContent() {
        let pageContent: ReactElement;

        if (!wars.farm || !wars.duck) {
            pageContent = <Navigate to="/promo/fight" />;
        } else if (wars.outcome && !turnState.time) {
            pageContent = <Result auth={auth} wars={wars} />;
        } else {
            const isEvent = Date.now() < new Date('2023-03-09T12:00:00.000Z').valueOf();

            pageContent = (
                <div className={`${classes.root} ${isEvent ? classes.event : ''}`}>
                    <Scene
                        wars={wars}
                        turnState={turnState}
                        currentRound={currentRound}
                        gameplayState={gameplayState}
                        updateTurnState={updateTurnState}
                    />
                    <UI
                        wars={wars}
                        turnState={turnState}
                        gameplayState={gameplayState}
                        updateTurnState={updateTurnState}
                    />

                    {defineButtonContent()}
                </div>
            );
        }

        return pageContent;
    }

    useEffect(() => {
        document.body.classList.add('no-header');

        return () => {
            document.body.classList.remove('no-header');
        };
    }, []);

    useEffect(() => {
        if (!wars.farm || !wars.duck) return;
        if (wars.stage < WarsStage.Battle && !wars.playerId) dispatch(initGameplay());

        const unsubscribe = GameplayService.subscribeForMessage(GameplayEvents.NEXT_ROUND, () => {
            setTurnState(GameplayService.getInitialTurnState());
        });

        const unsubscribeGameOver = GameplayService.subscribeForMessage(GameplayEvents.GAME_OVER, (data: GameData) => {
            dispatch(endGame(data.winner === wars.playerId, data.winner, data.winnerEarned));
        });

        return () => {
            unsubscribe();
            unsubscribeGameOver();
        };
    }, [wars.playerId]);

    return definePageContent();
};

export default React.memo(Gameplay);
