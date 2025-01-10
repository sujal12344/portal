import React, { FC, useCallback, useState, useEffect, useMemo } from 'react';
import classNames from 'classnames';
import { useTranslation } from 'react-i18next';

import { Ducks } from '$shared/constants/ducks';

import getRandomGenotype from './utils';
import reloadImg from './assets/reload.svg';
import st from './DucksContent.module.scss';

const ANIMAL_PARTS = ['hair', 'eyes', 'eyebrows', 'face', 'body', 'right_wing', 'left_wing', 'tail'];

const DuckSearch: FC = () => {
    const { t } = useTranslation();
    const [genotype, setGenotype] = useState(getRandomGenotype());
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

    const getDuckImageUrl = (genotype: string) => {
        const timestamp = Date.now();
        return `https://images.staging.wavesducks.com/api/images/DUCK-${genotype}.svg?${timestamp}?onPerch=false&jedi=false&world=None&direction=0&grayscale=false`;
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
                <div className={st.inputRow}>{/* Removed duckName div */}</div>
                <div className={st.duckContainer}>
                    {genotype.length === 8 ? (
                        <img
                            className={st.duck}
                            src={getDuckImageUrl(genotype)}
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

export default DuckSearch;
