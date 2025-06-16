import { FC } from 'react';

import Tooltip from '$/assets/sprite/tooltip.svg';
import Title from '$/components/common/Title';

import st from './AnimalPreview.module.scss';
import { NftName } from '$shared/types';

type AnimalColors = {
    [key: string]: string;
};

interface Props {
    name: string;
    assetId: string;
    animalImg?: string;
    color: AnimalColors;
    description?: string;
    diedParents?: (NftName | null)[];
    forBatch?: boolean;
}

const AnimalPreview: FC<Props> = ({ name, assetId, animalImg, color, description, diedParents = [], forBatch }) => {
    const bgColor = `#${color[name[name.length - 1]]}`;
    const isMutant = name.startsWith('MTNT');

    return (
        <div className={forBatch ? st.imageContainerBatch : st.imageContainer}>
            <img
                className={st.animalImage}
                src={animalImg ?? Tooltip}
                alt={`${assetId}`}
                style={{ backgroundColor: bgColor }}
            />

            <Title size="h3" className={st.title}>
                {isMutant ? description : name}
            </Title>
            {isMutant && (
                <Title size="h2" className={st.title}>
                    Died parent:{' '}
                    {diedParents.length
                        ? diedParents.map((parent) => (
                              <>
                                  <br />
                                  {parent}
                              </>
                          ))
                        : 'None'}
                </Title>
            )}
        </div>
    );
};
export default AnimalPreview;
