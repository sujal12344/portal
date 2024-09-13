import { FC } from 'react';

import Title from '$/components/common/Title';
import Tooltip from '$/assets/sprite/tooltip.svg';

import st from './AnimalPreview.module.scss';

type AnimalColors = {
    [key: string]: string;
};

interface Props {
    name: string;
    assetId: string;
    animalImg?: string;
    color: AnimalColors;
    description?: string;
}

const AnimalPreview: FC<Props> = ({ name, assetId, animalImg, color, description }) => {
    const bgColor = description ? `#${color[description[description.length - 1]]}` : `#${color[name[name.length - 1]]}`;
    return (
        <div className={st.imageContainer}>
            <img
                className={st.animalImage}
                src={animalImg ?? Tooltip}
                alt={`${assetId}`}
                style={{ backgroundColor: bgColor }}
            />

            <Title size="h2" className={st.title}>
                {name.startsWith('MTNT') ? description : name}
            </Title>
        </div>
    );
};
export default AnimalPreview;
