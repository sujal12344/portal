import { atom } from 'recoil';

export const onboardingSliderActiveIndex = atom<number>({
    key: 'OnboardingSlider.activeIndex',
    default: 0,
});

export const onboardingSliderIsLocked = atom<number[]>({
    key: 'onboarding-slider-is-locked-atom',
    default: [],
});

export const onboardingUsersSkipQuests = atom<boolean>({
    key: 'onboarding-user-skip-quests-atom',
    default: false,
});
