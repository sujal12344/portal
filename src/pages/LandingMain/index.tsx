import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Preloader from '$/components/common/Preloader';

import 'swiper/swiper.scss'; // core Swiper
import Economy from './components/Economy';
import GradientSection from './components/GradientSection';
import InGameNumbers from './components/InGameNumbers';
import Footer from './components/Footer';
import Header from './components/Header';
import Intro from './components/Intro';
import ProgressBar from './components/ProgressBar';
import './LandingMain.scss';

const LandingMain = (): JSX.Element => {
    const { i18n } = useTranslation();
    const [animationIsInit, setAnimationIsInit] = useState(false);

    useEffect(() => {
        const timerId = setTimeout(() => {
            setAnimationIsInit(true);
        }, 1000);

        return () => {
            clearTimeout(timerId);
        };
    }, []);

    return (
        <div className={`landing-page ${`landing-page--${i18n.language} landing-page-event`}`}>
            <ProgressBar />

            <Header />

            <Intro />

            <GradientSection />

            <Economy />

            <InGameNumbers />

            <Footer />

            <div className={`landing-page__preloader ${animationIsInit ? 'landing-page__preloader--loaded' : ''}`}>
                <Preloader isFullSize className="landing-page__preloader-element" />
            </div>
        </div>
    );
};

export default LandingMain;
