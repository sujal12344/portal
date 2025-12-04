import React, { FC, useCallback, useState, useEffect, useMemo } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';

import getRandomGenotype from './utils';
import reloadImg from './assets/reload.svg';
import st from './DucksContent.module.scss';
import ducksService from '$/services/api/ducks';
import { AnimalType } from '$shared/types/animals';
import caninesService from '$/services/api/canines';
import eaglesService from '$/services/api/eagles';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';
import bullsService from '$/services/api/bulls/instance';

const ANIMAL_PARTS = ['hair', 'eyes', 'eyebrows', 'face', 'body', 'right_wing', 'left_wing', 'tail'];

const AnimalSearch: FC<{ selectedAnimal: AnimalType }> = ({ selectedAnimal }) => {
    const { t } = useTranslation(['GuidePage', 'translations'], { nsMode: 'fallback' });
    const [genotype, setGenotype] = useState(getRandomGenotype(selectedAnimal));
    const [hoveredPart, setHoveredPart] = useState<string | null>(null);
    const handleMouseOver = useCallback((part: string) => {
        setHoveredPart(part);
    }, []);

    const handleMouseOut = useCallback(() => {
        setHoveredPart(null);
    }, []);

    const handleReloadClick = useCallback(() => {
        setGenotype(getRandomGenotype(selectedAnimal));
    }, [selectedAnimal]);

    const genToPartMap = useMemo(
        () =>
            ANIMAL_PARTS.reduce<Record<string, string>>(
                (acc, part, i) => ({
                    ...acc,
                    [part]: genotype[i] || '_',
                }),
                {},
            ),
        [genotype],
    );

    const handleAnimalService = (animalType: AnimalType) => {
        switch (animalType) {
            case AnimalType.DUCKS:
                return ducksService;
            case AnimalType.TURTLES:
                return turtlesService;
            case AnimalType.MUTANTS:
                return mutantsService;
            case AnimalType.CANINES:
                return caninesService;
            case AnimalType.FELINES:
                return felinesService;
            case AnimalType.EAGLES:
                return eaglesService;
            case AnimalType.BULLS:
                return bullsService;
        }
    };

    const animalImage = handleAnimalService(selectedAnimal).getImageByGenotype(genotype);

    const genPartsList = useMemo(() => Object.entries(genToPartMap), [genToPartMap]);

    useEffect(() => {
        setGenotype(getRandomGenotype(selectedAnimal));
    }, [selectedAnimal]);

    return (
        <div className={st.container}>
            <div className={st.sticky}>
                <div className={st.inputRow}>{/* Removed duckName div */}</div>
                <div className={st.duckContainer}>
                    {genotype.length === 8 ? (
                        <img
                            className={st.duck}
                            src={animalImage}
                            alt={`Duck ${genotype}`}
                            onError={(e) => {
                                const target = e.currentTarget;
                                target.src = '/ducks/hatched.svg';
                                console.error(`Failed to load duck image for genotype: ${genotype}`);
                            }}
                        />
                    ) : (
                        <div className={st.placeholder}>
                            <img
                                src="/ducks/hatched.svg"
                                alt="Placeholder"
                                className={st.placeholderImg}
                                style={{ width: '704px', height: '500px' }}
                            />
                        </div>
                    )}
                    <div className={st.bodyParts}>
                        {ANIMAL_PARTS.map((part) => (
                            <button
                                key={part}
                                onMouseOver={() => handleMouseOver(part)}
                                onFocus={() => handleMouseOver(part)}
                                onMouseOut={handleMouseOut}
                                onBlur={handleMouseOut}
                                type="button"
                                className={classNames(st.bodyPart, {
                                    [st.hoveredBodyPart]: hoveredPart === part,
                                })}
                                value={part}
                            >
                                {t(`animals_parts.${part}`)}
                            </button>
                        ))}
                    </div>
                </div>
                <div className={st.genes}>
                    {genPartsList.map(([part, gene]) => (
                        <button
                            key={part}
                            onMouseOver={() => handleMouseOver(part)}
                            onFocus={() => handleMouseOver(part)}
                            onMouseOut={handleMouseOut}
                            onBlur={handleMouseOut}
                            type="button"
                            className={classNames(st.gene, {
                                [st.isSomebodyHovered]: Boolean(hoveredPart),
                                [st.hoveredBodyPart]: hoveredPart === part,
                            })}
                            value={part}
                        >
                            {gene}
                        </button>
                    ))}
                </div>
                <button type="button" onClick={handleReloadClick} className={st.reloadBtn}>
                    <img className={st.reloadBtnIcon} src={reloadImg} alt="Reload" />
                </button>
            </div>
        </div>
    );
};

export default AnimalSearch;
