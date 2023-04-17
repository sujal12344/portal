import React from 'react';
import { useSetRecoilState } from 'recoil';

import { ROUTES } from '$/constants';
import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';

import { rewardErrorAtom } from '../../state';
import classes from './ErrorView.module.css';

const ErrorFooter = (): JSX.Element => {
    const { isAuth } = useAuth();
    const setError = useSetRecoilState(rewardErrorAtom);
    const close = useEffectiveCallback(() => {
        setError(null);
    });

    return (
        <footer className={classes.footer}>
            {!isAuth && (
                <Button href={`${ROUTES.LOGIN}?returnUrl=${ROUTES.HUNT_MAP}`} color="default" fluid>
                    Login
                </Button>
            )}
            <Button color="white" fluid onClick={close}>
                Continue
            </Button>
        </footer>
    );
};

export default ErrorFooter;
