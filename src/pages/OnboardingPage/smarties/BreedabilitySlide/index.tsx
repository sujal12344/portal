import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './BreedabilitySlide.module.scss';
import HowToBreed3Slide from '../HowToBreed3Slide';

const BreedabilitySlide = (): JSX.Element => {
    return (
        <TwoPartsTemplate
            columnContainer
            rightClassName={st.right}
            leftClassName={st.left}
            className={st.default}
            left={
                <TextBlock
                    className={st.textBlock}
                    title={<Trans ns="OnboardingPage" i18nKey="slides.breedability.title" />}
                >
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.breedability.text_1" />
                    </Text>

                    <br />

                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.breedability.text_2" />{' '}
                    </Text>
                </TextBlock>
            }
            right={<HowToBreed3Slide />}
        />
    );
};

export default BreedabilitySlide;
