import './Wars.sass';
import React, { FC, useEffect, useState } from 'react';
import { RouteComponentProps } from 'react-router';
import { Redirect, Route, Switch } from 'react-router-dom';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import type { WarsState } from '$shared/types';
import { WarsStage } from '$shared/enums';

import { AuthDataSignService } from '$/services/authentication';
import { loadGameData } from '$/store/actions/wars.actions';

import Gameplay from './Gameplay';
import Leaderboard from './Leaderboard';
import PageLoader from '../../common/PageLoader';
import Rules from './Rules';
import PersonalLeaderboard from './PersonalLeaderboard';
import Error from './Error';
import ChooseCollectiveFarm from '../Wars2/ChooseCollectiveFarm/ChooseCollectiveFarm';
import ChooseDuck from '../Wars2/ChooseDuck/ChooseDuck';

type AuthType = {
    auth: {
        type: string;
        address: string;
        publicKey: string;
    };
};

type WarsProps = RouteComponentProps;
const Wars: FC<WarsProps> = ({ match }) => {
    const [isAuthDataSigned, setIsAuthDataSigned] = useState(AuthDataSignService.isAuthDataSigned());
    const auth = useSelector((state) => (state as AuthType).auth, shallowEqual);
    const wars = useSelector((state) => (state as { wars: unknown }).wars, shallowEqual) as WarsState;
    const dispatch = useDispatch();

    useEffect(() => {
        if (!isAuthDataSigned) {
            AuthDataSignService.sign(auth.type, auth.publicKey).then(() => {
                setIsAuthDataSigned(true);
            });
        } else if (wars.ftue) {
            dispatch(loadGameData());
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isAuthDataSigned, wars]);

    if (!auth?.type || !auth?.address) {
        return <Redirect to="/login?returnUrl=/promo/fight" />;
    }

    return (
        <div className="wars">
            <div className="wars__gap">
                <p>Change orientation of the phone</p>
            </div>
            {/* eslint-disable-next-line no-nested-ternary */}
            {wars.stage === WarsStage.Loading || !isAuthDataSigned ? (
                <PageLoader />
            ) : wars.stage === WarsStage.Error ? (
                <Error wars={wars} />
            ) : (
                <Switch>
                    <Route exact path={match.url} component={ChooseDuck} />
                    <Route exact path={`${match.url}/farms`} component={ChooseCollectiveFarm} />
                    <Route path={`${match.url}/gameplay/:gameId?`} component={Gameplay} />
                    <Route path={`${match.url}/rules`} component={Rules} />
                    <Route path={`${match.url}/farms/leaderboard`} component={Leaderboard} />
                    <Route path={`${match.url}/leaderboard`} component={PersonalLeaderboard} />
                </Switch>
            )}
        </div>
    );
};

export default React.memo(Wars);
