import { useCallback, useMemo } from 'react';
import { Trans } from 'react-i18next';

import { useSwiper } from 'swiper/react';

import Button from '$/components/common/Button';
import useWindowSize from '$/hooks/useWindowSize';

import DesktopControls from '../../components/DesktopControls';
import MobileControls from '../../components/MobileControls';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import useOnboarding from '../../context/hooks';
import st from './WelcomeSlide.module.scss';
import { IMAGES_SERVICE_URL } from '$/constants';

const WelcomeSlide = (): JSX.Element => {
    const { handleClose, isShowMobileNav, showMobileNav } = useOnboarding();
    const { isMobile } = useWindowSize();
    const swiper = useSwiper();
    const zeusJackpotDuck = `${IMAGES_SERVICE_URL}/api/images/DUCK-WWWWZEUS-JU.svg`;

    const handleGo = useCallback(() => {
        if (isMobile) {
            showMobileNav();
        } else {
            swiper.slideNext();
        }
    }, [isMobile, showMobileNav, swiper]);

    const buttons = useMemo(
        () => (
            <>
                <Button color="yellow" onClick={handleGo} className={st.goButton}>
                    <Trans ns="OnboardingPage" i18nKey="slides.welcome.buttons.go" />
                </Button>
                <Button onClick={handleClose} className={st.skipButton}>
                    <Trans ns="OnboardingPage" i18nKey="slides.welcome.buttons.skip" />
                </Button>
            </>
        ),
        [handleClose, handleGo],
    );

    return (
        <TwoPartsTemplate
            className={st.container}
            rightClassName={st.right}
            left={
                <>
                    <TextBlock
                        className={st.textBlock}
                        title={<Trans ns="OnboardingPage" i18nKey="slides.welcome.title" />}
                    >
                        <Trans ns="OnboardingPage" i18nKey="slides.welcome.text" />
                    </TextBlock>

                    <DesktopControls className={st.desktopControls} />

                    {isMobile && buttons}

                    <MobileControls show={isShowMobileNav} />
                </>
            }
            right={
                <>
                    <img className={st.img} src={zeusJackpotDuck} alt="Zeus Jackpot" />

                    {!isMobile && buttons}
                </>
            }
        />
    );
};

export default WelcomeSlide;
