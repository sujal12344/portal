import React, { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import type { WarsState, IPlayerState } from '$shared/types';
import { WarsStage } from '$shared/enums';

import type { RootState } from '$/store';
import { cleanupGameplay, loadGameData } from '$/store/actions/wars.actions';

import TournamentAside from './TournamentAside';
import ChooseFarm from '../components/ChooseFarm';
import GameplayService from '../../../../services/Wars/GameplayService';
import TournamentContent from './TournamentContent';
import GameApiService from '../../../../services/Wars/GameApiService';
import classes from './Tournament.module.sass';

const Tournament: FC = () => {
    useTranslation('translations');
    const dispatch = useDispatch();

    const [playerState, setPlayerState] = useState<IPlayerState | null>(null);

    const wars = useSelector<RootState>((state) => state.wars, shallowEqual) as WarsState;

    useEffect(() => {
        if (wars.stage > WarsStage.Lobby) {
            GameplayService.leaveGame().then();
            dispatch(cleanupGameplay());
            dispatch(loadGameData());
        }
        GameApiService.fetchPlayerState().then(setPlayerState);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className={classes.root}>
            <div className={classes.content}>
                <div className={classes.alert}>
                    PLEASE NOTE THAT THE COMBAT MECHANICS ARE IN THE ALPHA TESTING STAGE AND WE WILL BE CHANGING THE
                    CHARACTERISTICS OF ALL ABILITIES DURING THE ALPHA TEST, AS WELL AS ADDING NEW ABILITIES AND
                    MECHANICS.
                    <br />
                    <br />
                    PRIZE POOL SIZE WILL BE CHANGED AFTER ALPHA-TEST
                </div>
                {wars.farm ? (
                    <TournamentContent wars={wars} playerState={playerState} updatePlayerState={setPlayerState} />
                ) : (
                    <ChooseFarm />
                )}
            </div>
            <div className={classes.aside}>
                <TournamentAside wars={wars} playerState={playerState} />
            </div>
        </div>
    );
};

export default React.memo(Tournament);
