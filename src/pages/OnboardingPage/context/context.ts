import { createContext } from 'react';

export interface Context {
    handleClose: () => void;
    isShowMobileNav: boolean;
    showMobileNav: () => void;
    hideMobileNav: () => void;
}

export const OnboardingContext = createContext<Context | undefined>(undefined);
