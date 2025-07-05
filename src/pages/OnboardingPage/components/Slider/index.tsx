import { ReactNode, useCallback } from 'react';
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
}

const Slider = ({ slides }: Props): JSX.Element => {
    const { isMobile } = useWindowSize();
    const { hideMobileNav } = useOnboarding();
    const setActiveIndex = useSetRecoilState(onboardingSliderActiveIndex);
    const skipQuests = useRecoilValue(onboardingUsersSkipQuests);

    const handleSlideChange = useCallback(
        (swiper) => {
            hideMobileNav();
            setActiveIndex(swiper.activeIndex);
        },
        [hideMobileNav, setActiveIndex],
    );

    return (
        <Swiper
            allowTouchMove={isMobile}
            fadeEffect={{ crossFade: true }}
            effect="fade"
            onSlideChange={handleSlideChange}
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
