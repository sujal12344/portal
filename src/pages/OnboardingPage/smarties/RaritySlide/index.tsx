import { Trans } from 'react-i18next';

import duckElon from '$/assets/svg/ducks/elon.svg';
import Text from '$/components/common/Text';
import useWindowSize from '$/hooks/useWindowSize';

import DuckScheme from '../../components/DuckScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './RaritySlide.module.scss';

const RaritySlide = (): JSX.Element => {
    const { isMobile } = useWindowSize();

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans i18nKey="onboarding.slides.rarity.title" />}>
                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.rarity.text_1" />
                    </Text>

                    <br />

                    <Text block as="span">
                        <Trans i18nKey="onboarding.slides.rarity.text_2" />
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
