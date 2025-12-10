import { FC } from 'react';

import Title from '$/components/common/Title';

import st from './AnimalPreview.module.scss';
import { NftName } from '$shared/types';

const Tooltip = '/img/assets/sprite/tooltip.svg';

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
    bonusItemName?: string;
    bonusItemImg?: string;
}

const AnimalPreview: FC<Props> = ({
    name,
    assetId,
    animalImg,
    color,
    description,
    diedParents = [],
    forBatch,
    bonusItemName,
    bonusItemImg,
}) => {
    const bgColor = `#${color[name[name.length - 1]]}`;
    const isMutant = name.startsWith('MTNT');
    const hasBonus = !!(bonusItemImg && bonusItemName);

    return (
        <div className={forBatch ? st.imageContainerBatch : st.imageContainer}>
            <div className={st.columns}>
                {/* Mutant Column */}
                <div className={st.column}>
                    <img
                        className={st.animalImage}
                        src={animalImg ?? Tooltip}
                        alt={`${assetId}`}
                        style={
                            hasBonus
                                ? { backgroundColor: bgColor, width: '220px', height: '220px', objectFit: 'contain' }
                                : { backgroundColor: bgColor, width: '260px', height: '300px', objectFit: 'contain' }
                        }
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

                {/* Bonus Item Column */}
                {hasBonus && (
                    <div className={st.column}>
                        <img
                            className={st.animalImage}
                            src={bonusItemImg}
                            alt={bonusItemName}
                            style={{ width: '220px', height: '220px', objectFit: 'contain' }}
                        />
                        <Title size="h3" className={st.title}>
                            Bonus: {bonusItemName}
                        </Title>
                    </div>
                )}
            </div>
        </div>
    );
};
export default AnimalPreview;
