import cn from 'classnames';
import { useCallback, useEffect } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';

import { useSwiper } from 'swiper/react';

import Icon from '$/components/common/Icon';

import SlidesEnum, { skipSlides } from '../../constants';
import { onboardingSliderActiveIndex, onboardingSliderIsLocked, onboardingUsersSkipQuests } from '../../state';
import st from './SliderControls.module.scss';
import { Trans } from 'react-i18next';
import useAuth from '$/hooks/useAuth';
import SliderButtons from './SliderButtons';

const icoFullArrowLeft = '/img/assets/sprite/full-arrow-left.svg';

const getNextButtonText = (slide: number, userAddress: string | null | undefined): string | null => {
    if (slide === SlidesEnum.QUESTS_INTRODUCTION) {
        return userAddress ? 'controls.need_waves' : 'slides.quests.log_in_warning';
    }

    if (slide === SlidesEnum.QUEST_1 || slide === SlidesEnum.QUEST_2 || slide === SlidesEnum.QUEST_3) {
        return 'controls.complete_first';
    }

    return null;
};
const SliderControls = (): JSX.Element => {
    const swiper = useSwiper();
    const activeIndex = useRecoilValue(onboardingSliderActiveIndex);
    const lockedSlide = useRecoilValue(onboardingSliderIsLocked);
    const setLockedSlides = useSetRecoilState(onboardingSliderIsLocked);

    const skipQuests = useRecoilValue(onboardingUsersSkipQuests);
    const { userAddress } = useAuth();
    const isNavigationHidden =
        activeIndex === Object.values(SlidesEnum)[0] || activeIndex === Object.values(SlidesEnum).length;

    const nextButtonText = getNextButtonText(activeIndex, userAddress);
    const isNeedWavesText = nextButtonText === 'controls.need_waves';
    const isLocked = !skipQuests && lockedSlide.includes(swiper.activeIndex);

    const handleGoNext = useCallback(() => {
        if (isLocked) return;
        swiper.slideNext();
    }, [isLocked, swiper]);

    const handleGoPrev = useCallback(() => {
        swiper.slidePrev();
    }, [swiper]);

    useEffect(() => {
        const handleKeydown = ({ code }: KeyboardEvent) => {
            switch (code) {
                case 'ArrowLeft':
                    handleGoPrev();
                    break;
                case 'ArrowRight':
                    handleGoNext();
            }
        };

        document.addEventListener('keydown', handleKeydown);

        return () => {
            document.removeEventListener('keydown', handleKeydown);
        };
    }, [handleGoNext, handleGoPrev]);

    useEffect(() => {
        const slideKey = sessionStorage.getItem('ONBOARDING_CURRENT_SLIDE');
        if (slideKey) {
            swiper.slideTo(Number(slideKey), 0);
            sessionStorage.removeItem('ONBOARDING_CURRENT_SLIDE');
        }
    }, [swiper]);

    const isLastSlide = skipQuests
        ? swiper.activeIndex === SlidesEnum.NEXT_STEP - skipSlides.length
        : swiper.activeIndex === SlidesEnum.NEXT_STEP;

    useEffect(() => {
        const QUESTS_INTRO = SlidesEnum.QUESTS_INTRODUCTION;
        const shouldLockQuestIntro = !skipQuests && isNeedWavesText;
        setLockedSlides((prev) => {
            const has = prev.includes(QUESTS_INTRO);
            if (shouldLockQuestIntro && !has) return [...prev, QUESTS_INTRO];
            if (!shouldLockQuestIntro && has) return prev.filter((i) => i !== QUESTS_INTRO);
            return prev;
        });
    }, [isNeedWavesText, skipQuests, setLockedSlides]);

    return (
        <footer className={cn(st.container, { [st.isHidden]: isNavigationHidden })}>
            <div className={st.controls}>
                <button type="button" onClick={handleGoPrev} className={cn(st.button, st.control)}>
                    <Icon item={icoFullArrowLeft} />
                </button>

                <div style={{ display: 'flex', gap: '20px' }}>
                    {swiper.activeIndex === SlidesEnum.QUESTS_INTRODUCTION && <SliderButtons />}
                    {!isLastSlide &&
                        (isLocked && isNeedWavesText ? (
                            <span style={{ color: 'white' }}>
                                <Trans i18nKey={nextButtonText as string} ns="OnboardingPage" />
                            </span>
                        ) : (
                            <button
                                type="button"
                                onClick={handleGoNext}
                                className={cn(st.button, st.control, {
                                    [st.locked]: isLocked && Boolean(nextButtonText),
                                })}
                            >
                                {isLocked && nextButtonText && <Trans i18nKey={nextButtonText} ns="OnboardingPage" />}
                                {!isLocked && <Icon item={icoFullArrowLeft} className={st.next} />}
                            </button>
                        ))}
                </div>
            </div>
        </footer>
    );
};

export default SliderControls;
