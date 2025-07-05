import { Trans } from 'react-i18next';

import imgWaves from '$/assets/svg/waves.svg';
import Text from '$/components/common/Text';
import { useWavesPrice } from '$/hooks/balances';

import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './WavesSlide.module.scss';
import { DEPOSIT_WAVES_URL } from '$/constants';

const WavesSlide = (): JSX.Element => {
    const { data: dollar } = useWavesPrice();

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans ns="OnboardingPage" i18nKey="slides.waves.title" />}>
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.waves.price" />
                        &nbsp;
                        <Text color="yellow">${dollar?.toFixed(2) ?? 0}</Text>
                    </Text>
                    <br />
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.waves.text_1" />
                    </Text>
                    <br />
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.waves.text_2" />
                    </Text>
                    <Trans
                        ns="OnboardingPage"
                        i18nKey="slides.waves.text_3"
                        components={{ text: <Text as="span" color="yellow" /> }}
                        values={{ amount: ((dollar ?? 0) * 0.005)?.toFixed(4) }}
                    />
                    <Text block as="span">
                        <a className={st.smallText} href={DEPOSIT_WAVES_URL} target="_blank" rel="noopener noreferrer">
                            <Trans ns="OnboardingPage" i18nKey="slides.quests.buy_here" />
                        </a>
                    </Text>
                </TextBlock>
            }
            right={<img className={st.img} src={imgWaves} alt="WAVES" />}
        />
    );
};

export default WavesSlide;
