import { useContext } from 'react';

import { OnboardingContext, Context } from './context';

const useOnboarding = (): Context => {
    const context = useContext(OnboardingContext);

    if (!context) {
        throw new Error('useOnboarding must be used within an OnboardingProvider');
    }

    return context;
};

export default useOnboarding;
