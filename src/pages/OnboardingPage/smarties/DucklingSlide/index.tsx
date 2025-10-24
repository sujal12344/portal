import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './DucklingSlide.module.scss';
import NewDuckSlide from '../NewDuckSlide';

const duckling = '/svg/ducks/duckling.svg';
const DucklingSlide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans ns="OnboardingPage" i18nKey="slides.duckling.title" />}>
                <Text block as="span">
                    <Trans ns="OnboardingPage" i18nKey="slides.duckling.text_1" />
                </Text>

                <br />

                <Text block as="span">
                    <Trans ns="OnboardingPage" i18nKey="slides.duckling.text_2" />
                </Text>
                <NewDuckSlide />
            </TextBlock>
        }
        right={<img className={st.duckling} src={duckling} alt="" />}
    />
);

export default DucklingSlide;
