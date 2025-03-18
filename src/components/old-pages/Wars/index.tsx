import React, { FC, useEffect, useState } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { RouteProps } from 'react-router';
import { Navigate } from 'react-router-dom';
import './Wars.sass';

import { WarsStage } from '$shared/enums';
import type { WarsState } from '$shared/types';

import { AuthDataSignService } from '$/services/authentication';
import { loadGameData } from '$/store/actions/wars.actions';

import PageLoader from '../../common/PageLoader';
import ChooseDuck from '../Wars2/ChooseDuck/ChooseDuck';
import Error from './Error';

type AuthType = {
    auth: {
        type: string;
        address: string;
        publicKey: string;
    };
};

type WarsProps = RouteProps;
const Wars: FC<WarsProps> = () => {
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
        return <Navigate to="/login?returnUrl=/promo/fight" />;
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
                <ChooseDuck />
            )}
        </div>
    );
};

export default React.memo(Wars);
