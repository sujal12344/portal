import { ReactNode, useCallback, useMemo } from 'react';
import { useRecoilValue, useSetRecoilState } from 'recoil';
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/effect-fade';

import useWindowSize from '$/hooks/useWindowSize';

import useOnboarding from '../../context/hooks';
import { onboardingSliderActiveIndex, onboardingUsersSkipQuests } from '../../state';
import SliderControls from '../SliderControls';
import st from './Slider.module.scss';
import cn from 'classnames';
import { skipSlides } from '../../constants';

interface Props {
    slides: Partial<Record<number, ReactNode>>;
    initialIndex?: number;
}

const Slider = ({ slides, initialIndex }: Props): JSX.Element => {
    const { isMobile } = useWindowSize();
    const { hideMobileNav } = useOnboarding();
    const setActiveIndex = useSetRecoilState(onboardingSliderActiveIndex);
    const skipQuests = useRecoilValue(onboardingUsersSkipQuests);

    const handleSlideChange = useCallback(
        (swiper) => {
            hideMobileNav();
            setActiveIndex(swiper.activeIndex);
            try {
                sessionStorage.setItem('ONBOARDING_CURRENT_SLIDE', String(swiper.activeIndex));
            } catch {}
        },
        [hideMobileNav, setActiveIndex],
    );

    const initialSlide = useMemo(() => {
        if (typeof initialIndex === 'number') return initialIndex;
        try {
            const saved = sessionStorage.getItem('ONBOARDING_CURRENT_SLIDE');
            return saved ? Number(saved) : 0;
        } catch {
            return 0;
        }
    }, [initialIndex]);

    return (
        <Swiper
            allowTouchMove={isMobile}
            fadeEffect={{ crossFade: true }}
            effect="fade"
            onSlideChange={handleSlideChange}
            initialSlide={initialSlide}
            slidesPerView={1}
            className={st.slider}
            touchMoveStopPropagation
            simulateTouch={false}
        >
            {Object.entries(slides).map(([key, content]) => {
                if (skipQuests && skipSlides.includes(key)) {
                    return;
                }
                return (
                    <SwiperSlide key={key} className={cn(st.slide, 'scroll-container')}>
                        {content}
                    </SwiperSlide>
                );
            })}

            <span slot="container-end" className={st.sliderControls}>
                <SliderControls />
            </span>
        </Swiper>
    );
};

export default Slider;
