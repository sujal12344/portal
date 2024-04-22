import { FC, FocusEvent, MouseEvent, useCallback, useMemo, useState } from 'react';
import cn from 'classnames';

import ducksService from '$/services/api/ducks';

import { bodyParts, INITIAL_GENOTYPE } from './constants';
import { getRandomGenotype } from './utils';
import reloadImg from './assets/reload.svg';
import st from './DucksContent.module.scss';

const DucksContent: FC = () => {
    const [genotype, setGenotype] = useState(INITIAL_GENOTYPE);
    const [hoveredPart, setHoveredPart] = useState<keyof typeof bodyParts | null>(null);

    const genToBodyPartMap = useMemo(
        () => bodyParts.reduce<Record<string, string>>((acc, part, i) => ({ ...acc, [part]: genotype[i] }), {}),
        [genotype],
    );

    const handleReloadClick = useCallback(() => {
        setGenotype(getRandomGenotype());
    }, []);

    const duckSrc = useMemo(() => ducksService.getImageByGenotype(genotype), [genotype]);
    const genBodyPartList = useMemo(() => Object.entries(genToBodyPartMap), [genToBodyPartMap]);

    const handleMouseOver = useCallback((e: MouseEvent<HTMLButtonElement> | FocusEvent<HTMLButtonElement>) => {
        setHoveredPart(e.currentTarget.value as keyof typeof bodyParts);
    }, []);

    const handleMouseOut = useCallback(() => setHoveredPart(null), []);

    return (
        <div className={st.container}>
            <div className={st.sticky}>
                <div className={st.duckContainer}>
                    <img className={st.duck} src={duckSrc} alt="" />

                    <div className={st.bodyParts}>
                        {genBodyPartList.map(([part]) => (
                            <button
                                onMouseOver={handleMouseOver}
                                onFocus={handleMouseOver}
                                onMouseOut={handleMouseOut}
                                onBlur={handleMouseOut}
                                type="button"
                                key={part}
                                className={cn(st.bodyPart, { [st.hoveredBodyPart]: hoveredPart === part })}
                                value={part}
                            >
                                {part}
                            </button>
                        ))}
                    </div>
                </div>

                <div className={st.dataContainer}>
                    <div className={st.genes}>
                        {genBodyPartList.map(([part, gene]) => (
                            <button
                                onMouseOver={handleMouseOver}
                                onFocus={handleMouseOver}
                                onMouseOut={handleMouseOut}
                                onBlur={handleMouseOut}
                                type="button"
                                className={cn(st.gene, {
                                    [st.isSomebodyHovered]: Boolean(hoveredPart),
                                    [st.hoveredBodyPart]: hoveredPart === part,
                                })}
                                key={part}
                                value={part}
                            >
                                {gene}
                            </button>
                        ))}
                    </div>

                    <button type="button" onClick={handleReloadClick}>
                        <img className={st.reloadBtnIcon} src={reloadImg} alt="" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DucksContent;
