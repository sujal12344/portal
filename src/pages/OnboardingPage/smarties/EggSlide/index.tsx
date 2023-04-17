import { Trans } from 'react-i18next';

import imgEgg from '$/assets/svg/egg.svg';
import Text from '$/components/common/Text';
import { useEGGTokenDetailsBalance } from '$/hooks/balances';

import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './EggSlide.module.scss';

const EggSlide = (): JSX.Element => {
    const { data: dollar } = useEGGTokenDetailsBalance();

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.egg.title" />}>
                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.egg.text_1" />
                    </Text>

                    <br />

                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.egg.text_2" />
                        &nbsp;
                        <Text color="yellow">${dollar.price.toFixed(2) ?? 0}</Text>
                    </Text>
                </TextBlock>
            }
            right={<img className={st.img} src={imgEgg} alt="" />}
        />
    );
};

export default EggSlide;
