import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import duckElon from '$/assets/svg/ducks/elon.svg';

import DuckScheme from '../../components/DuckScheme';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import DuckTag from '../../components/DuckTag';
import st from './GenotypeSlide.module.scss';

const GenotypeSlide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.genotype.title" />}>
                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.genotype.text_1" />
                </Text>

                <br />

                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.genotype.text_2" />
                </Text>
            </TextBlock>
        }
        right={
            <DuckScheme
                showAttributes
                highlightGenotype
                genotype="AAAAAAAA-GY"
                duckName="Elon #00001"
                imgSrc={duckElon}
                className={st.duck}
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
