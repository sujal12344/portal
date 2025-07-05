import { Trans, useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';

import DuckScheme from '../../components/AnimalScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './ColorSlide.module.scss';
import cn from 'classnames';
import { AnimalType } from '$shared/types/animals';
import { ANIMAL_PROPERTIES } from '$shared/constants';

const ColorSlide = (): JSX.Element => {
    const { t } = useTranslation(['OnboardingPage', 'translations'], { nsMode: 'fallback' });

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <TextBlock className={st.textBlock} title={<Trans ns="OnboardingPage" i18nKey="slides.color.title" />}>
                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.color.text_1" />
                    </Text>

                    <br />

                    <div className={st.colorsContainer}>
                        {Object.entries(ANIMAL_PROPERTIES).map(([animalType, { colors }]) => (
                            <div key={animalType}>
                                <h4>{t(`animals.${animalType.toLowerCase()}`)}</h4>
                                {Object.entries(colors).map(([colorKey, colorValue]) => (
                                    <span
                                        key={`${colorKey}-${colorValue}`}
                                        className={cn(st.colorLetters, {
                                            [st.whiteText]: [AnimalType.EAGLES, AnimalType.MUTANTS].includes(
                                                animalType as AnimalType,
                                            ),
                                        })}
                                        style={{
                                            backgroundColor: `#${colorValue}`,
                                        }}
                                    >
                                        {colorKey}
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                    <br />

                    <Text block as="span">
                        <Trans ns="OnboardingPage" i18nKey="slides.color.text_2" />
                    </Text>
                </TextBlock>
            }
            right={
                <DuckScheme
                    genotype={`${'D'.repeat(8)}-GC`}
                    className={st.duck}
                    geneClassName={st.gene}
                    animalType={AnimalType.FELINES}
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
};

export default ColorSlide;
