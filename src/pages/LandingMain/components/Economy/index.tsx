import { Autoplay, Mousewheel, Navigation } from 'swiper';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Swiper, SwiperSlide } from 'swiper/react/swiper-react';

import { economyCardsData } from './config';
import useEconomyCards from './hooks';

export interface IEconomyItem {
    name: string;
    imgSrc: string;
    waves: number | string;
    usd: number | string;
    date: string;
}

const Economy = (): JSX.Element => {
    const { t } = useTranslation();
    const economySwiperInitialSlide = 0;
    const [economyActiveSlideDuck, setEconomyActiveSlideDuck] = useState(economySwiperInitialSlide);
    const cards = useEconomyCards();

    return (
        <div className="landing-page__economy economy ui-section js-snap-section">
            <div className="ui-container economy__container">
                <div className="economy__cell economy__cell--main">
                    <div className="economy__main">
                        <div className="economy__main-title">{t('landing_main.economy.title')}</div>
                        <div className="economy__main-description">{t('landing_main.economy.desc')}</div>
                        <div className="economy__main-link-wrapper">
                            <a
                                href="/marketplace"
                                target="_blank"
                                rel="nofollow noreferrer noreferrer"
                                className="economy__main-link"
                            >
                                → {t('landing_main.economy.marketplace')}
                            </a>

                            <a
                                href="https://opensea.io/collection/waves-ducks-official"
                                target="_blank"
                                rel="nofollow noreferrer noreferrer"
                                className="economy__main-link"
                            >
                                → {t('landing_main.economy.open-sea')}
                            </a>
                        </div>
                    </div>
                </div>
                <div className="economy__cell economy__cell--image">
                    <div className="economy__image">
                        {cards.map((item, i) => (
                            <div className="economy__image-img-wrapper" key={item.name + item.date}>
                                <img
                                    src={item.imgSrc}
                                    alt="img"
                                    className={`economy__image-img ${
                                        economyActiveSlideDuck === i ? 'economy__image-img--active' : ''
                                    }`}
                                />
                            </div>
                        ))}
                    </div>
                </div>
                <div className="economy__cell economy__cell--slider">
                    <div className="economy__slider">
                        <div className="economy__slider-iw">
                            <Swiper
                                className="economy__slider-swiper"
                                modules={[Navigation, Mousewheel, Autoplay]}
                                spaceBetween={0}
                                autoplay={{ delay: 2000, pauseOnMouseEnter: true }}
                                initialSlide={economySwiperInitialSlide}
                                slidesPerView={1}
                                freeMode
                                mousewheel={{ releaseOnEdges: false }}
                                navigation={{
                                    prevEl: '.economy__slider-nav-el--prev',
                                    nextEl: '.economy__slider-nav-el--next',
                                }}
                                onSlideChange={(swiper) => {
                                    setEconomyActiveSlideDuck(swiper.activeIndex);
                                }}
                            >
                                {economyCardsData.map((item) => (
                                    <SwiperSlide key={item.name}>
                                        <div className="economy__slider-slide">
                                            <div className="economy__slider-slide-name">{item.name}</div>
                                            <div className="economy__slider-slide-desc">
                                                Purchased for{' '}
                                                <span className="economy__slider-slide-desc-waves">{item.waves}</span>{' '}
                                                <br />
                                                {item.usd}
                                            </div>
                                            <div className="economy__slider-slide-date">{item.date}</div>
                                        </div>
                                    </SwiperSlide>
                                ))}
                            </Swiper>
                            <div className="economy__slider-nav">
                                <div className="economy__slider-nav-el economy__slider-nav-el--prev">
                                    <svg
                                        className="economy__slider-nav-el-ico"
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="19"
                                        height="16"
                                        viewBox="0 0 19 16"
                                    >
                                        <path d="M4 9.512L18.064 9.512L18.064 7.4L4 7.4L9.088 2.336L7.744 0.992001L0.279998 8.456L7.744 15.92L9.088 14.6L4 9.512Z" />
                                    </svg>
                                </div>
                                <div className="economy__slider-nav-el economy__slider-nav-el--next">
                                    <svg
                                        className="economy__slider-nav-el-ico"
                                        xmlns="http://www.w3.org/2000/svg"
                                        width="19"
                                        height="16"
                                        viewBox="0 0 19 16"
                                    >
                                        <path d="M15 6.488H0.936V8.6H15L9.912 13.664L11.256 15.008L18.72 7.544L11.256 0.079999L9.912 1.4L15 6.488Z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Economy;
