import React, { useEffect, useRef, useState, ReactElement } from 'react';
import { Link, Redirect } from 'react-router-dom';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import type { RootState } from '$/store';
import usePrevious from '$/hooks/usePrevious';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { UPDATE_BALANCES } from '$/store/actions/actions';
import reachGoal from '$/utils/reachGoal';
import HeaderDropdownMenu from '$/components/layout/HeaderDropdownMenu';

import Logo from '../Logo';
import CloseButton from '../CloseButton';
import st from './Header.module.scss';

interface IProps {
    isMobile?: boolean;
}

const Header = (props: IProps): ReactElement => {
    const { isMobile } = props;
    const dispatch = useDispatch();
    const auth = useSelector((state: RootState) => state.auth, shallowEqual);
    const prevAddress = usePrevious(auth?.address);
    const { t } = useTranslation();

    const [redirectToPortfolio, setRedirectToPortfolio] = useState<boolean>(false);

    const metricsAttemptsCount = useRef(0);
    const metricsIntervalHandler = useRef<number>();
    const sentEvents = useRef({
        intercom: false,
        ga: false,
    });

    const onRedirectToPortfolio = useEffectiveCallback(() => {
        setRedirectToPortfolio(true);
    });

    const sendMetrics = useEffectiveCallback(() => {
        try {
            const localStorageData = window.localStorage.getItem('angle-store-key');

            if (!localStorageData) {
                return;
            }

            const authData = JSON.parse(localStorageData).auth;

            if (metricsIntervalHandler.current) {
                return;
            }

            metricsIntervalHandler.current = window.setInterval(() => {
                if (typeof globalThis.ga !== 'undefined' && !sentEvents.current.ga) {
                    reachGoal('auth', { address: authData.address }, authData.type, authData.address);
                    sentEvents.current.ga = true;
                }

                // if (typeof globalThis.Intercom !== 'undefined' && !sentEvents.current.intercom) {
                //     // eslint-disable-next-line no-console
                //     console.log(`Sending data to intercom...`);
                //     globalThis.Intercom('update', {
                //         ...authData,
                //         eggsBalance: authData.eggsBalance * 100,
                //         wavesBalance: authData.wavesBalance * 1e8,
                //     });
                //
                //     sentEvents.current.intercom = true;
                // }
                metricsAttemptsCount.current++;

                if ((sentEvents.current.intercom && sentEvents.current.ga) || metricsAttemptsCount.current > 20) {
                    clearInterval(metricsIntervalHandler.current);
                }
            }, 3000);
        } catch (e) {
            // eslint-disable-next-line no-console
            console.log('Error while sending Intercom data');
        }
    });

    useEffect(() => {
        sendMetrics();
    }, [sendMetrics]);

    useEffect(() => {
        if (auth && prevAddress) {
            const { address } = auth;

            if (prevAddress !== address) {
                if (address) {
                    dispatch({ type: UPDATE_BALANCES, address });
                    onRedirectToPortfolio();
                }
            }
        }
    }, [auth, dispatch, onRedirectToPortfolio, prevAddress]);

    return (
        <header className={st.header}>
            {redirectToPortfolio && auth && auth.address && <Redirect to={`/portfolio/${auth.address}`} />}

            <div className={st.headerContent}>
                <CloseButton className={st.closeButton} isMobile={isMobile} onClick={onRedirectToPortfolio} />
                <Logo className={st.logo} />

                <div className={st.actions}>
                    {!(auth && auth.address) && (
                        <Link to={ROUTES.LOGIN} className={cn(st.action, st.loginBtn)}>
                            {t('header.connect_wallet')}
                        </Link>
                    )}

                    {!isMobile && <HeaderDropdownMenu className={st.action} />}
                </div>
            </div>
        </header>
    );
};

export default Header;
