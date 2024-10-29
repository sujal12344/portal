import { useCallback, useMemo } from 'react';
import { Trans } from 'react-i18next';

import { useSwiper } from 'swiper/react';

import imgNineDuck from '$/assets/svg/ducks/nine.svg';
import Button from '$/components/common/Button';
import useWindowSize from '$/hooks/useWindowSize';

import DesktopControls from '../../components/DesktopControls';
import MobileControls from '../../components/MobileControls';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import useOnboarding from '../../context/hooks';
import st from './WelcomeSlide.module.scss';

const WelcomeSlide = (): JSX.Element => {
    const { handleClose, isShowMobileNav, showMobileNav } = useOnboarding();
    const { isMobile } = useWindowSize();
    const swiper = useSwiper();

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
                <Button color="yellow" size="big" onClick={handleGo} className={st.goButton}>
                    <Trans i18nKey="onboarding.slides.welcome.buttons.go" />
                </Button>
                <Button onClick={handleClose} className={st.skipButton}>
                    <Trans i18nKey="onboarding.slides.welcome.buttons.skip" />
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
                    <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.welcome.title" />}>
                        <Trans i18nKey="onboarding.slides.welcome.text" />
                    </TextBlock>

                    <DesktopControls className={st.desktopControls} />

                    {isMobile && buttons}

                    <MobileControls show={isShowMobileNav} />
                </>
            }
            right={
                <>
                    <img className={st.img} src={imgNineDuck} alt="" />

                    {!isMobile && buttons}
                </>
            }
        />
    );
};

export default WelcomeSlide;
