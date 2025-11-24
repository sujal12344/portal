import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Preloader from '$/components/common/Preloader';

import 'swiper/scss'; // core Swiper
import './LandingMain.scss';
import Economy from './components/Economy';
import Footer from './components/Footer';
import GradientSection from './components/GradientSection';
import Header from './components/Header';
import InGameNumbers from './components/InGameNumbers';
// import Intro from './components/Intro';
import EnhancedHero from './components/EnhancedHero';
import ProgressBar from './components/ProgressBar';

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

            {/* <Intro /> */}
            <EnhancedHero />

            <GradientSection />

            <Economy />

            <InGameNumbers />

            <Footer />

            <div className={`landing-page__preloader ${animationIsInit ? 'landing-page__preloader--loaded' : ''}`}>
                <Preloader isFullSize className="landing-page__preloader-element landing-page-event" />
            </div>
        </div>
    );
};

export default LandingMain;
