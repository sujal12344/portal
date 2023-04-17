import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import duckElon from '$/assets/svg/ducks/elon.svg';

import DuckScheme from '../../components/DuckScheme';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import DuckTag from '../../components/DuckTag';
import st from './HowToBreed1Slide.module.scss';

const HowToBreed1Slide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.how_to_breed_1.title" />}>
                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.how_to_breed_1.text" />
                </Text>
            </TextBlock>
        }
        right={
            <DuckScheme
                highlightName
                highlightGenotype
                genotype="AAAAAAAA-GY"
                duckName="Elon #00001"
                imgSrc={duckElon}
                className={st.duck}
                tags={
                    <>
                        <DuckTag theme="light-green">4% Rarity</DuckTag>
                        <DuckTag theme="silver">Genesis</DuckTag>
                        <DuckTag theme="light-green">Can Breed</DuckTag>
                    </>
                }
            />
        }
    />
);

export default HowToBreed1Slide;
