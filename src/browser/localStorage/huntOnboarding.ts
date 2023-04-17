export const HUNT_ONBOARDING = 'hunt_onboarding';

export const getHuntOnboardingWasCompleted = (): boolean => Boolean(localStorage.getItem(HUNT_ONBOARDING));
export const setHuntOnboardingWasCompleted = (): void => {
    localStorage.setItem(HUNT_ONBOARDING, 'true');
};
