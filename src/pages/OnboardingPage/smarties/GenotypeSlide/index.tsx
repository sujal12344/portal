import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';

import AnimalScheme from '../../components/AnimalScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './GenotypeSlide.module.scss';
import { AnimalType } from '$shared/types/animals';

const GenotypeSlide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans ns="OnboardingPage" i18nKey="slides.genotype.title" />}>
                <Text block as="span">
                    <Trans ns="OnboardingPage" i18nKey="slides.genotype.text_1" />
                </Text>

                <br />

                <Text block as="span">
                    <Trans ns="OnboardingPage" i18nKey="slides.genotype.text_2" />
                </Text>
            </TextBlock>
        }
        right={
            <AnimalScheme
                showAttributes
                highlightGenotype
                genotype="BBBBBBBB-GA"
                className={st.duck}
                animalType={AnimalType.CANINES}
                tags={
                    <>
                        <DuckTag transparent theme="light-green">
                            4% Rarity
                        </DuckTag>
                        <DuckTag transparent theme="silver">
                            Genesis
                        </DuckTag>
                        <DuckTag transparent theme="light-green">
                            Can Breed
                        </DuckTag>
                    </>
                }
            />
        }
    />
);

export default GenotypeSlide;
