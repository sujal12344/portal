import { Trans } from 'react-i18next';

import duckElon from '$/assets/svg/ducks/elon.svg';
import Text from '$/components/common/Text';
import useWindowSize from '$/hooks/useWindowSize';

import DuckScheme from '../../components/DuckScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './BreedabilitySlide.module.scss';

const BreedabilitySlide = (): JSX.Element => {
    const { isMobile } = useWindowSize();

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.breedability.title" />}>
                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.breedability.text_1" />
                    </Text>

                    <br />

                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.breedability.text_2" />{' '}
                    </Text>
                </TextBlock>
            }
            right={
                <DuckScheme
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
                            <DuckTag theme="light-green" size={isMobile ? 'small' : 'large'}>
                                Can Breed
                            </DuckTag>
                        </>
                    }
                />
            }
        />
    );
};

export default BreedabilitySlide;
