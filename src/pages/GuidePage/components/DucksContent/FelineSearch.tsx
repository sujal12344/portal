import React, { FC, useCallback, useState, useMemo } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';

import { Felines, FELINE_CURRENT_GENESIS } from '$shared/constants/felines';

import reloadImg from './assets/reload.svg';
import st from './DucksContent.module.scss';

const ANIMAL_PARTS = ['hair', 'eyes', 'eyebrows', 'face', 'body', 'right_wing', 'left_wing', 'tail'];

const FelineSearch: FC = () => {
    const { t } = useTranslation();
    const getRandomGenotype = () => {
        const letters = ['A', 'B', 'C', 'D'];
        let genotype = '';
        for (let i = 0; i < 8; i++) {
            const randomIndex = Math.floor(Math.random() * letters.length);
            genotype += letters[randomIndex];
        }
        return genotype;
    };

    const [genotype, setGenotype] = useState(() => getRandomGenotype());
    const [hoveredPart, setHoveredPart] = useState<string | null>(null);

    const handleMouseOver = useCallback((part: string) => {
        setHoveredPart(part);
    }, []);

    const handleMouseOut = useCallback(() => {
        setHoveredPart(null);
    }, []);

    const handleReloadClick = useCallback(() => {
        setGenotype(getRandomGenotype());
    }, []);

    const getFelineImageUrl = (genotype: string) => {
        const timestamp = Date.now();
        return `https://images.staging.wavesducks.com/api/images/FELI-${genotype}.svg?${timestamp}?onPerch=false&jedi=false&world=None&direction=0&grayscale=false`;
    };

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

    const genPartsList = useMemo(() => Object.entries(genToPartMap), [genToPartMap]);

    return (
        <div className={st.container}>
            <div className={st.sticky}>
                <div className={st.inputRow}>{/* Removed felineName div */}</div>
                <div className={st.duckContainer}>
                    {genotype.length === 8 ? (
                        <img
                            className={st.duck}
                            src={getFelineImageUrl(genotype)}
                            alt={`Feline ${genotype}`}
                            onError={(e) => {
                                const target = e.currentTarget;
                                target.src = '/src/assets/svg/feline-shadow.svg';
                                console.error(`Failed to load feline image for genotype: ${genotype}`);
                            }}
                        />
                    ) : (
                        <div className={st.placeholder}>
                            <img
                                src="/src/assets/svg/feline-shadow.svg"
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
                                {t(`animal_parts.${part}`)}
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

export default FelineSearch;
