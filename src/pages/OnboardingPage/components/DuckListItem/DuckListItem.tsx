import React, { useMemo } from 'react';

import ducksService from '$/services/api/ducks';

import st from './DuckListItem.module.css';

interface Props {
    caption: string;
    genotype?: string;
}

const DuckListItem = ({ caption, genotype }: Props): JSX.Element => {
    const imgSrc = useMemo(() => ducksService.getImageByGenotype(genotype ?? caption), [genotype, caption]);

    return (
        <li className={st.item}>
            <figure className={st.figure}>
                <img src={imgSrc} alt={caption} className={st.img} />

                <figcaption>{caption}</figcaption>
            </figure>
        </li>
    );
};

export default DuckListItem;
