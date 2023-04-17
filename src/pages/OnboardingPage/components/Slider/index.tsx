import { ReactNode, useCallback } from 'react';
import { EffectFade } from 'swiper';
import { useSetRecoilState } from 'recoil';

import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/swiper.min.css';
import 'swiper/modules/effect-fade/effect-fade.scss';

import useWindowSize from '$/hooks/useWindowSize';

import SlidesEnum from '../../constants';
import st from './Slider.module.scss';
import SliderControls from '../SliderControls';
import useOnboarding from '../../context/hooks';
import onboardingSliderActiveIndex from '../../state';

interface Props {
    slides: Partial<Record<SlidesEnum, ReactNode>>;
}

const Slider = ({ slides }: Props): JSX.Element => {
    const { isMobile } = useWindowSize();
    const { hideMobileNav } = useOnboarding();
    const setActiveIndex = useSetRecoilState(onboardingSliderActiveIndex);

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
            modules={[EffectFade]}
            effect="fade"
            onSlideChange={handleSlideChange}
            slidesPerView={1}
            className={st.slider}
        >
            {Object.entries(slides).map(([key, content]) => (
                <SwiperSlide key={key} className={st.slide}>
                    {content}
                </SwiperSlide>
            ))}

            <span slot="container-end">
                <SliderControls />
            </span>
        </Swiper>
    );
};

export default Slider;
