import { FC, useMemo, useState, useCallback } from 'react';
import { useHistory } from 'react-router';

import { ROUTES } from '$/constants';
import { ONBOARDING } from '$/browser/localStorage';
import useLocalStorage from '$/hooks/local-storage';

import { Context, OnboardingContext } from './context';

const OnboardingProvider: FC = ({ children }) => {
    const history = useHistory();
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
            history.push(ROUTES.FARM);
        }
    }, [history, setOnboardingWasCompleted]);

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
