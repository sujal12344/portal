import cn from 'classnames';
import { forwardRef, ReactNode } from 'react';

import Text from '$/components/common/Text';

import st from './AnimalScheme.module.scss';
import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines';
import turtlesService from '$/services/api/turtles';
import { AnimalType } from '$shared/types/animals';
import mutantsService from '$/services/api/mutants';
import { getAnimalNameByGenotype } from '$/utils/animals';
import { useTranslation } from 'react-i18next';

interface Props {
    className?: string;
    imgClassName?: string;
    nameClassName?: string;
    genotypeClassName?: string;
    geneClassName?: string;
    showAttributes?: boolean;
    highlightName?: boolean;
    highlightGenotype?: boolean;
    tags?: ReactNode;
    genotype: string;
    animalType: AnimalType;
    highlightLetters?: number[];
    comment?: ReactNode;
    commentClassName?: string;
}

const AnimalScheme = forwardRef<HTMLDivElement, Props>(
    (
        {
            genotype,
            showAttributes,
            highlightName,
            highlightGenotype,
            className,
            imgClassName,
            nameClassName,
            genotypeClassName,
            geneClassName,
            tags,
            animalType,
            highlightLetters,
            comment,
            commentClassName,
        },
        ref,
    ): JSX.Element => {
        const [genes] = genotype.split('-');
        const geneByPart = genes.length === 8 ? genes.split('') : genes.match(/.{1,2}/g) || [];
        const { t } = useTranslation(['OnboardingPage', 'translations'], { nsMode: 'fallback' });
        const services = {
            [AnimalType.DUCKS]: ducksService,
            [AnimalType.TURTLES]: turtlesService,
            [AnimalType.MUTANTS]: mutantsService,
            [AnimalType.CANINES]: caninesService,
            [AnimalType.FELINES]: felinesService,
            [AnimalType.EAGLES]: eaglesService,
        };
        const animalService = services[animalType];
        const imgSrc = animalService ? animalService.getImageByGenotype(genotype) : '';
        const animalName = getAnimalNameByGenotype(genotype, animalType);

        return (
            <div ref={ref} className={cn(st.container, className)}>
                <div className={st.top}>
                    <ul className={cn(st.attributes, { [st.showAttributes]: showAttributes })}>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.hair')}</Text>{' '}
                            <Text color="white">{geneByPart[0]}</Text>
                        </li>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.eyebrows')}</Text>{' '}
                            <Text color="white">{geneByPart[1]}</Text>
                        </li>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.tail')}</Text>{' '}
                            <Text color="white">{geneByPart[2]}</Text>
                        </li>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.left_wing')}</Text>{' '}
                            <Text color="white">{geneByPart[3]}</Text>
                        </li>
                    </ul>
                    {comment && <div className={cn(st.animalComment, commentClassName)}>{comment}</div>}
                    <img className={cn(st.img, imgClassName)} src={imgSrc} alt="" />

                    <ul className={cn(st.attributes, { [st.showAttributes]: showAttributes })}>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.eyes')}</Text>{' '}
                            <Text color="white">{geneByPart[4]}</Text>
                        </li>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.face')}</Text>{' '}
                            <Text color="white">{geneByPart[5]}</Text>
                        </li>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.right_wing')}</Text>{' '}
                            <Text color="white">{geneByPart[6]}</Text>
                        </li>
                        <li className={st.attribute}>
                            <Text transparent>{t('animals_parts.body')}</Text>{' '}
                            <Text color="white">{geneByPart[7]}</Text>
                        </li>
                    </ul>
                </div>

                <Text
                    as="p"
                    size="large"
                    align="center"
                    transparent={!highlightName}
                    className={cn(st.duckName, nameClassName)}
                >
                    {animalName}
                </Text>

                <Text as="div" align="center" className={cn(st.genotype, genotypeClassName)}>
                    {genotype.split('').map((gene, i) => (
                        <Text
                            as="span"
                            // eslint-disable-next-line react/no-array-index-key
                            key={gene + i}
                            className={cn(
                                st.gene,
                                {
                                    [st.transparent]: !highlightGenotype,
                                    [st.highlightLetters]: highlightLetters?.includes(i),
                                },
                                geneClassName,
                            )}
                        >
                            {gene}
                        </Text>
                    ))}
                </Text>

                <div className={st.tags}>{tags}</div>
            </div>
        );
    },
);

AnimalScheme.displayName = 'AnimalScheme';
export default AnimalScheme;
