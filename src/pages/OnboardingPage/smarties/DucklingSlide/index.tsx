import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import duckling from '$/assets/svg/ducks/duckling.svg';

import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './DucklingSlide.module.scss';

const DucklingSlide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.duckling.title" />}>
                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.duckling.text_1" />
                </Text>

                <br />

                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.duckling.text_2" />
                </Text>
            </TextBlock>
        }
        right={<img className={st.duckling} src={duckling} alt="" />}
    />
);

export default DucklingSlide;
