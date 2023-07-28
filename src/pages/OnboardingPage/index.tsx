import { OnboardingProvider } from './context';
import OnboardingPageContent from './smarties/OnboardingPageContent';

const OnboardingPage = (): JSX.Element => (
    <OnboardingProvider>
        <OnboardingPageContent />
    </OnboardingProvider>
);

export default OnboardingPage;
