import { FC } from 'react';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { AnimalType } from '$shared/types/animals';

import ShowStakingItem from '$/pages/AnimalPage/smarties/StakingItem/ShowStakingItem';
import st from './SelectStakingItemContent.module.scss';

interface IProps {
    animalType: AnimalType;
    stakingItems: Record<string, number>;
    onSelectColor: (color: string) => void;
}

const SelectStakingItemContent: FC<IProps> = ({ animalType, stakingItems, onSelectColor }) => {
    const animalProps = ANIMAL_PROPERTIES[animalType];
    const allColors = Object.keys(animalProps!.colors).filter((color) => color !== 'U');
    // now sort by values, for example, stakingItems: { D: 0, G: 0, R: 4, S: 1 } then sorted to [R, S, D, G]
    // .sort((a, b) => stakingItems[b] - stakingItems[a]);
    // console.log({ stakingItems, allColors });

    return (
        <div className={st.container}>
            <div className={st.colorGrid}>
                {allColors.map((color) => {
                    const colorHex = `#${animalProps?.colors[color]}`;
                    const count = stakingItems?.[color] || 0;
                    const hasItem = count > 0;

                    return (
                        <button
                            key={color}
                            className={`${st.colorOption} ${!hasItem ? st.needsToBuy : ''}`}
                            onClick={() => onSelectColor(color)}
                            style={{ backgroundColor: colorHex }}
                        >
                            <div className={st.itemImage}>
                                <ShowStakingItem colorLetter={color} animalType={animalType} />
                            </div>
                            <div className={st.labelContainer}>
                                <span className={st.colorLabel}>{color}</span>
                                {hasItem ? (
                                    <span className={st.colorCount}>x{count}</span>
                                ) : (
                                    <span className={st.buyBadge}>Buy</span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default SelectStakingItemContent;
