import { FC, useEffect } from 'react';
import { useDispatch } from 'react-redux';

import type { WarsState } from '$shared/types';

import { ROUTES } from '$/constants';
import history from '$/services/history';
import GameplayService from '$/services/Wars/GameplayService';
import { reachGoalOnce } from '$/utils/reachGoal';
import { cleanupGameplay } from '$/store/actions/wars.actions';

import classes from './Result.module.sass';
import Lost from '../../Wars2/Lost/Lost';
import Victory from '../../Wars2/Victory/Victory';
import NoWinners from '../../Wars2/NoWinners/NoWinners';

interface ResultProps {
    wars: WarsState;
    auth: {
        eggsBalance: number;
        wavesBalance: number;
        publicKey: string;
        type: string;
        address: string;
    };
}
const Result: FC<ResultProps> = ({ auth, wars }) => {
    const dispatch = useDispatch();
    if (!wars.outcome || !wars.farm) throw new Error();

    const closeGame = () => {
        history.push(ROUTES.FIGHT);
        GameplayService.leaveGame();
        dispatch(cleanupGameplay());
    };

    useEffect(() => {
        document.fullscreenElement
            ?.requestFullscreen()
            ?.then(() => document?.exitFullscreen?.())
            .catch(() => void 0);
        // eslint-disable-next-line no-underscore-dangle
        reachGoalOnce('FINISHED_FIGHT', auth.address, wars._id);
        // eslint-disable-next-line no-underscore-dangle
        if (wars.outcome?.isWin) reachGoalOnce('WIN_FIGHT', auth.address, wars._id);
        setTimeout(() => GameplayService.signGameProcess(false, auth.type).then(), 300);
        // eslint-disable-next-line
    }, []);

    return (
        <div className={classes.root}>
            {/* eslint-disable-next-line no-nested-ternary */}
            {wars.outcome.isWin ? (
                <Victory closeGame={closeGame} />
            ) : wars.outcome.winner === 'NOBODY' ? (
                <NoWinners closeGame={closeGame} />
            ) : (
                <Lost closeGame={closeGame} />
            )}
        </div>
    );
};

export default Result;
