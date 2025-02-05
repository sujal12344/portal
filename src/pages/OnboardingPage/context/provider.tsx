import { FC, useCallback, useMemo, useState } from 'react';
import { useHistory } from 'react-router';

import { ONBOARDING } from '$/browser/localStorage';
import { ROUTES } from '$/constants';
import useLocalStorage from '$/hooks/local-storage';

import { Context, OnboardingContext } from './context';
import getUrl from '$/utils/getUrl';
import useAuth from '$/hooks/useAuth';

const OnboardingProvider: FC = ({ children }) => {
    const history = useHistory();
    const { userAddress } = useAuth();
    const [, setOnboardingWasCompleted] = useLocalStorage(ONBOARDING);
    const [isShowMobileNav, setShowMobileNav] = useState(false);

    const showMobileNav = useCallback(() => {
        setShowMobileNav(true);
    }, []);

    const hideMobileNav = useCallback(() => {
        setShowMobileNav(false);
    }, []);

    const handleClose = useCallback(() => {
        setOnboardingWasCompleted('true');
        if (history.location.pathname === ROUTES.ONBOARDING) {
            history.push(getUrl(ROUTES.NEW_FARM, { address: userAddress, tab: 'all' }));
        }
    }, [history, setOnboardingWasCompleted, userAddress]);

    const value = useMemo<Context>(
        () => ({
            handleClose,
            isShowMobileNav,
            showMobileNav,
            hideMobileNav,
        }),
        [handleClose, hideMobileNav, isShowMobileNav, showMobileNav],
    );

    return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
};

export default OnboardingProvider;
