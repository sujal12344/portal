import { atom } from 'recoil';

const onboardingSliderActiveIndex = atom<number>({
    key: 'OnboardingSlider.activeIndex',
    default: 0,
});

export default onboardingSliderActiveIndex;
