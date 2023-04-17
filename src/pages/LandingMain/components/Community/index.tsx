import cn from 'classnames';
import { Mousewheel } from 'swiper';
import React, { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Swiper, SwiperSlide } from 'swiper/react/swiper-react';

import { COMMUNITY_LINK } from '$shared/constants';

import Button from '$/components/common/Button';

import st from './Community.module.scss';
import commonSt from '../../Landing.module.scss';
import { data } from './config';

interface Props {
    id: string;
}

const Community = forwardRef<HTMLDivElement, Props>(({ id }, ref): JSX.Element => {
    const { t } = useTranslation();

    return (
        <section id={id} ref={ref} className={cn(commonSt.section, 'ui-section', 'js-snap-section')}>
            <h2 className={commonSt.title}>{t('landing_main.community.title')}</h2>

            <p className={cn(commonSt.text, st.text)}>{t('landing_main.community.text')}</p>

            <Swiper
                modules={[Mousewheel]}
                className="community__swiper"
                slidesPerView="auto"
                spaceBetween={20}
                mousewheel={{ releaseOnEdges: false }}
                freeMode
                breakpoints={{
                    767: {
                        spaceBetween: 20,
                    },
                }}
            >
                {data.map((card) => (
                    <SwiperSlide className="community__swiper-slide" key={card.name}>
                        <a
                            className={`community__card ${
                                card.class && card.class.length > 0 ? `community__card--${card.class}` : ''
                            }`}
                            href={t(card.link)}
                            rel="noopener noreferrer nofollow"
                        >
                            <span className="community__card-content">
                                <span className="community__card-name">
                                    {t(card.name)
                                        .split('\n')
                                        .filter(Boolean)
                                        .map((str) => (
                                            <span className="community__card-name-row" key={str}>
                                                {str}
                                            </span>
                                        ))}
                                </span>
                                <br />
                                <span className="community__card-desc">{card.price}</span>
                            </span>
                            <span className="community__card-image">
                                <img className="community__card-image-img" src={card.imgSrc} alt="img" />
                            </span>
                        </a>
                    </SwiperSlide>
                ))}
            </Swiper>

            <Button external size="big" className={cn(commonSt.button, st.button)} href={COMMUNITY_LINK}>
                {t('landing_main.community.button')}
            </Button>
        </section>
    );
});

Community.displayName = 'Community';

export default Community;
