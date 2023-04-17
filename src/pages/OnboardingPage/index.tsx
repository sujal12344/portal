import { useTurnOffIntercom } from '$/hooks/useTurnOffIntercom';

import { OnboardingProvider } from './context';
import OnboardingPageContent from './smarties/OnboardingPageContent';

const OnboardingPage = (): JSX.Element => {
    useTurnOffIntercom();

    return (
        <OnboardingProvider>
            <OnboardingPageContent />
        </OnboardingProvider>
    );
};

export default OnboardingPage;
