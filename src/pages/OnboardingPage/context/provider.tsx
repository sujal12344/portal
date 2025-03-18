import { FC, useCallback, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { ONBOARDING } from '$/browser/localStorage';
import { ROUTES } from '$/constants';
import useLocalStorage from '$/hooks/local-storage';

import { Context, OnboardingContext } from './context';
import getUrl from '$/utils/getUrl';
import useAuth from '$/hooks/useAuth';

const OnboardingProvider: FC = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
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
        if (location.pathname === ROUTES.ONBOARDING) {
            navigate(getUrl(ROUTES.NEW_FARM, { address: userAddress, tab: 'all' }));
        }
    }, [location.pathname, navigate, setOnboardingWasCompleted, userAddress]);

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
