import { Trans } from 'react-i18next';

import Text from '$/components/common/Text';
import useWindowSize from '$/hooks/useWindowSize';

import DuckScheme from '../../components/AnimalScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './RaritySlide.module.scss';
import { AnimalType } from '$shared/types/animals';

const RaritySlide = (): JSX.Element => {
    const { isMobile } = useWindowSize();

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans ns="OnboardingPage" i18nKey="slides.rarity.title" />}>
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.rarity.text_1" />
                    </Text>

                    <br />

                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.rarity.text_2" />
                    </Text>
                </TextBlock>
            }
            right={
                <DuckScheme
                    genotype={`${'D'.repeat(8)}-GD`}
                    animalType={AnimalType.EAGLES}
                    className={st.duck}
                    tags={
                        <>
                            <DuckTag theme="light-green" size={isMobile ? 'small' : 'large'}>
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
};

export default RaritySlide;
