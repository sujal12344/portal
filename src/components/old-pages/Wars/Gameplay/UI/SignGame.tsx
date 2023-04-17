import React, { FC, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import { shallowEqual, useSelector } from 'react-redux';

import { SIGN_GAME_TIMEOUT } from '$shared/constants';

import type { RootState } from '$/store';
import GameplayService from '$/services/Wars/GameplayService';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Button from '$/components/common/Button';

import useTimer from './useTimer';
import classes from './UI.module.sass';

const SignGame: FC = () => {
    const timer = useTimer(SIGN_GAME_TIMEOUT * 0.001);
    const [isSigned, setIsSigned] = useState(false);
    const auth = useSelector((state: RootState) => state.auth, shallowEqual);

    const sign = useEffectiveCallback(() => {
        GameplayService.signGameProcess(true, auth.type)
            .then(() => {
                setIsSigned(true);
                GameplayService.hasPlayerSignedMatch = true;
            })
            .catch(() => void 0);
    });

    useEffect(() => {
        sign();
    }, [sign]);

    return (
        <div className={`${classes.window} ${classes.matchmaking}`}>
            <h3>
                <Trans i18nKey={isSigned ? 'fight.wait_for_opponent_sign' : 'fight.sign_required'} />
            </h3>
            <p>
                <Trans i18nKey="fight.sign_time_left" />: <strong>{timer}s</strong>
            </p>
            {!isSigned && <Button onClick={sign}>Sign</Button>}
        </div>
    );
};

export default SignGame;
