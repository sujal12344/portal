import cn from 'classnames';
import { useCallback, useEffect } from 'react';
import { Trans } from 'react-i18next';
import { useRecoilValue } from 'recoil';

import { useSwiper } from 'swiper/react';

import icoFullArrowLeft from '$/assets/sprite/full-arrow-left.svg';
import Icon from '$/components/common/Icon';

import SlidesEnum from '../../constants';
import onboardingSliderActiveIndex from '../../state';
import st from './SliderControls.module.scss';

const nextButtonTexts = {
    [SlidesEnum.HOW_TO_BREED_1]: 'onboarding.controls.find_out',
    [SlidesEnum.HOW_TO_BREED_2]: 'onboarding.controls.breed',
    [SlidesEnum.HOW_TO_USE_DUCK_2]: 'onboarding.controls.find_out',
};

const SliderControls = (): JSX.Element => {
    const swiper = useSwiper();
    const activeIndex = useRecoilValue(onboardingSliderActiveIndex);
    const isNavigationHidden = activeIndex === SlidesEnum.WELCOME || activeIndex === SlidesEnum.GUIDE;

    const handleGoNext = useCallback(() => {
        swiper.slideNext();
    }, [swiper]);

    const handleGoPrev = useCallback(() => {
        swiper.slidePrev();
    }, [swiper]);

    useEffect(() => {
        const handleKeydown = ({ code }: KeyboardEvent) => {
            switch (code) {
                case 'KeyW':
                case 'KeyA':
                case 'ArrowUp':
                case 'ArrowLeft':
                    handleGoPrev();
                    break;
                case 'KeyS':
                case 'KeyD':
                case 'ArrowDown':
                case 'ArrowRight':
                    handleGoNext();
            }
        };

        document.addEventListener('keydown', handleKeydown);

        return () => {
            document.removeEventListener('keydown', handleKeydown);
        };
    }, [handleGoNext, handleGoPrev]);

    return (
        <footer className={cn(st.container, { [st.isHidden]: isNavigationHidden })}>
            <div className={st.controls}>
                <button type="button" onClick={handleGoPrev} className={cn(st.button, st.control)}>
                    <Icon item={icoFullArrowLeft} />
                </button>

                <button
                    type="button"
                    onClick={handleGoNext}
                    className={cn(st.button, st.control, { [st.yellow]: Boolean(nextButtonTexts[activeIndex]) })}
                >
                    <Trans i18nKey={nextButtonTexts[activeIndex]} />

                    <Icon item={icoFullArrowLeft} className={st.next} />
                </button>
            </div>
        </footer>
    );
};

export default SliderControls;
