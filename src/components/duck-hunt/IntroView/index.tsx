import { FC } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import Text from '$/components/common/Text';
import ImagesLoop from '$/components/common/ImagesLoop';
import HuntText from '$/components/duck-hunt/HuntText';

import eggPreview from './assets/egg.png';
import eggVideo from './assets/egg.webm';
import generateBackgroundQueue from './config';
import st from './IntroView.module.scss';

interface Props {
    className?: string;
}

const IntroView: FC<Props> = ({ children, className }) => (
    <section className={cn(st.container, className)}>
        <ImagesLoop
            timeout={3000}
            generateQueue={generateBackgroundQueue}
            imgClassName={st.img}
            activeImgClassName={st.visible}
        />

        <div className={st.header}>
            <span className={st.waves}>Waves</span>

            <HuntText thin className={st.title} as="h1" size="h4">
                Duck Hunt
            </HuntText>

            <Text size="medium" className={st.text}>
                <Trans i18nKey="duck_hunt_landing.intro.caption" />
            </Text>
        </div>

        <div className={st.eggWrapper}>
            <video className={st.video} autoPlay muted loop playsInline height="350px" poster={eggPreview}>
                <source src={eggVideo} type="video/webm" />
            </video>
        </div>

        {children}
    </section>
);

export default IntroView;
