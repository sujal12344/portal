import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import duckElonQueen from '$/assets/svg/ducks/elon-queen.svg';

import DuckScheme from '../../components/DuckScheme';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import DuckTag from '../../components/DuckTag';
import st from './HowToUseDuck1Slide.module.scss';

const HowToUseDuck1Slide = (): JSX.Element => (
    <TwoPartsTemplate
        rightClassName={st.right}
        left={
            <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.how_to_use_duck_1.title" />}>
                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.how_to_use_duck_1.text_1" />{' '}
                </Text>

                <br />

                <Text block as="span">
                    <Trans i18nKey="onboarding.slides.how_to_use_duck_1.text_2" />{' '}
                </Text>
            </TextBlock>
        }
        right={
            <DuckScheme
                highlightName
                highlightGenotype
                genotype="AAKKAKKA-HY"
                duckName="Elon Queen #21892"
                imgSrc={duckElonQueen}
                className={st.duck}
                tags={
                    <>
                        <DuckTag theme="purple" size="medium">
                            100% Rarity
                        </DuckTag>
                        <DuckTag theme="magenta" size="medium">
                            Hero
                        </DuckTag>
                        <DuckTag theme="light-green" size="medium">
                            Can Breed
                        </DuckTag>
                        <img className={st.achievement} src="/ducks/achievements/grownup.png" alt="" />
                    </>
                }
            />
        }
    />
);

export default HowToUseDuck1Slide;
