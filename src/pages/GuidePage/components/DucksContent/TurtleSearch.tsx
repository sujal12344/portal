import React, { FC, useCallback, useState, useEffect, useMemo } from 'react';
import classNames from 'classnames';

import { Turtles } from '$shared/constants/turtles';

import getRandomTurtleGenotype from './utils';
import reloadImg from './assets/reload.svg';
import st from './DucksContent.module.scss';

const TURTLE_PARTS = ['Hair', 'Eyes', 'Eyebrows', 'Face', 'Body', 'Right\nWing', 'Left\nWing', 'Tail'];

const TurtleSearch: FC = () => {
    const [genotype, setGenotype] = useState(getRandomTurtleGenotype());
    const [hoveredPart, setHoveredPart] = useState<string | null>(null);

    const handleMouseOver = useCallback((part: string) => {
        setHoveredPart(part);
    }, []);

    const handleMouseOut = useCallback(() => {
        setHoveredPart(null);
    }, []);

    const handleReloadClick = useCallback(() => {
        setGenotype(getRandomTurtleGenotype());
    }, []);

    const getTurtleImageUrl = (genotype: string) => {
        const timestamp = Date.now();
        return `https://images.staging.wavesducks.com/api/images/TRTL-${genotype}.svg?${timestamp}?onPerch=false&jedi=false&world=None&direction=0&grayscale=false`;
    };

    const genToPartMap = useMemo(
        () =>
            TURTLE_PARTS.reduce<Record<string, string>>(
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
                <div className={st.inputRow}>{/* Removed turtleName div */}</div>
                <div className={st.duckContainer}>
                    {genotype.length === 8 ? (
                        <img
                            className={st.duck}
                            src={getTurtleImageUrl(genotype)}
                            alt={`Turtle ${genotype}`}
                            onError={(e) => {
                                const target = e.currentTarget;
                                target.src = '/src/assets/svg/turtles/turtle-shadow.svg';
                                console.error(`Failed to load turtle image for genotype: ${genotype}`);
                            }}
                        />
                    ) : (
                        <div className={st.placeholder}>
                            <img
                                src="/src/assets/svg/turtles/turtle-shadow.svg"
                                alt="Placeholder"
                                className={st.placeholderImg}
                                style={{ width: '704px', height: '500px' }}
                            />
                        </div>
                    )}
                    <div className={st.bodyParts}>
                        {TURTLE_PARTS.map((part) => (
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
                                {part}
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

export default TurtleSearch;
