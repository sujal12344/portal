import { Trans, useTranslation } from 'react-i18next';

import Text from '$/components/common/Text';

import AnimalScheme from '../../components/AnimalScheme';
import DuckTag from '../../components/DuckTag';
import TextBlock from '../../components/TextBlock';
import TwoPartsTemplate from '../../components/TwoPartsTemplate';
import st from './AnimalSlide.module.scss';
import { AnimalType } from '$shared/types/animals';
import i18n from '$/i18n';
import { IMAGES_SERVICE_URL } from '$/constants';
import { ANIMAL_TYPE_BY_PREFIX } from '$shared/constants';
import Tooltip from '$/components/common/Tooltip';

const AnimalSlide = ({ animalType }: { animalType: AnimalType }): JSX.Element => {
    const { t } = useTranslation(['OnboardingPage', 'translations'], { nsMode: 'fallback' });

    let suffix = 'GA';
    switch (animalType) {
        case AnimalType.DUCKS:
            suffix = 'GY';
            break;
        case AnimalType.TURTLES:
            suffix = 'GR';
            break;
        case AnimalType.MUTANTS:
            suffix = 'GA';
    }

    const genotype = animalType !== AnimalType.MUTANTS ? 'A'.repeat(8) : 'TCDPDPDPTCDPDPTC';
    const animalName = animalType.toLowerCase();

    const isMutant = animalType === AnimalType.MUTANTS;
    const isTurtle = animalType === AnimalType.TURTLES;
    const prefix = Object.entries(ANIMAL_TYPE_BY_PREFIX).find(([_, value]) => animalType === value)?.[0];

    return (
        <TwoPartsTemplate
            rightClassName={st.right}
            left={
                <>
                    <TextBlock
                        className={st.textBlock}
                        title={<Trans ns="OnboardingPage" i18nKey={`slides.${animalName}.title`} />}
                    >
                        <Text block as="span">
                            <Trans
                                ns="OnboardingPage"
                                i18nKey={`slides.${animalName}.text_1`}
                                components={{
                                    tgLink: <a target="_blank" rel="noopener noreferrer" />,
                                }}
                            />
                        </Text>
                        {i18n.exists(`onboarding.slides.${animalName}.text_2`) && (
                            <Text block as="span">
                                <Trans
                                    ns="OnboardingPage"
                                    i18nKey={`slides.${animalName}.text_2`}
                                    components={{
                                        tgLink: <a target="_blank" rel="noopener noreferrer" />,
                                    }}
                                />
                            </Text>
                        )}
                    </TextBlock>
                    <div className={st.classOptionsContainer}>
                        <div className={st.classOptionsContentContainer}>
                            <Tooltip target={<span>!</span>} position="top" className={st.tooltipIcon}>
                                {t('tooltips.put_on_farming', {
                                    animal: t(`animals.${animalType.toLowerCase()}`),
                                })}
                            </Tooltip>
                            <img
                                src={`${IMAGES_SERVICE_URL}/api/images/${prefix}-${genotype}.svg?${isMutant ? 'onFarming' : 'onPerch'}=true&color=${suffix[1]}`}
                                alt="pato"
                            />
                            <span>{t('tooltips.text.on_farming')}</span>
                        </div>
                        {animalType === AnimalType.DUCKS && (
                            <>
                                <div className={st.classOptionsContentContainer}>
                                    <Tooltip target={<span>!</span>} position="top" className={st.tooltipIcon}>
                                        {t('tooltips.play_hunt')}
                                    </Tooltip>
                                    <img
                                        src={`${IMAGES_SERVICE_URL}/api/images/${prefix}-${genotype}.svg?world=hunt`}
                                        alt="pato"
                                    />
                                    <span>{t('tooltips.text.play_hunt')}</span>
                                </div>
                            </>
                        )}
                        {!isMutant && (
                            <div className={st.classOptionsContentContainer}>
                                <Tooltip target={<span>!</span>} position="top" className={st.tooltipIcon}>
                                    {t('tooltips.burn_on_rebirth', {
                                        animal: t(`animals.${animalType.toLowerCase()}`),
                                    })}
                                </Tooltip>
                                <img
                                    src={`${IMAGES_SERVICE_URL}/api/images/${prefix}-${genotype}.svg?grayscale=true`}
                                    alt="pato"
                                />
                                <span>{t('tooltips.text.rebirth')}</span>
                            </div>
                        )}
                    </div>
                </>
            }
            right={
                <>
                    <AnimalScheme
                        highlightName
                        highlightLetters={isMutant ? [0, 1, 10, 11] : []}
                        genotype={`${genotype}-${suffix}`}
                        className={st.duck}
                        animalType={animalType}
                        tags={
                            <>
                                {!isTurtle && <DuckTag theme="green">4% {t('slides.rarity.title')}</DuckTag>}
                                {!isMutant && (
                                    <DuckTag theme="silver">{t('slides.generation.generations.genesis')}</DuckTag>
                                )}
                                {!isMutant && <DuckTag theme="green">{t('common.can_breed')}</DuckTag>}
                                {isMutant && (
                                    <div className={st.tooltipWrapper}>
                                        <p className={st.tooltip}>
                                            {t('tooltips.mutant_genes', {
                                                gene: 'TC',
                                                letter: 'C',
                                                animal: t('animals.turtle'),
                                            })}
                                        </p>
                                        <p className={st.tooltip}>
                                            {t('tooltips.mutant_genes', {
                                                gene: 'DP',
                                                letter: 'P',
                                                animal: t('animals.duck'),
                                            })}
                                        </p>
                                    </div>
                                )}
                            </>
                        }
                    />
                </>
            }
        />
    );
};

export default AnimalSlide;
