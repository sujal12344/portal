import cn from 'classnames';
import { FC, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { ANIMAL_PROPERTIES } from '$shared/constants';
import { isJackpot } from '$shared/domain/ducks';
import { AnimalType } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import Title from '$/components/common/Title';
import { useAnimalDetailsV2 } from '$/hooks/animals';
import { StakingItemContext, useStakingItem } from '$/hooks/items/UseStakingItem';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';

import SelectedButton from '../SelectButton/SelectButton';
import ShowStakingItem from '../ShowStakingItem';
import st from './listStakingItem.module.scss';

type ListStakingItemsProps = {
    animalType: AnimalType;
    price: number;
    coupons: number;
};

const ListStakingItems: FC<ListStakingItemsProps> = ({ animalType, price, coupons }: ListStakingItemsProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: animalDetails } = useAnimalDetailsV2(nftId || '', animalType);
    const animalProps = ANIMAL_PROPERTIES[animalType];
    const stakingItemTranslation = singularize(animalProps.stakingItem, animalType === AnimalType.TURTLES);
    const { t } = useTranslation('AnimalPage');

    const {
        userHasStakingItems,
        StakingItemColor: backgroundColor,
        stakingItemColorLetter,
        changeStakingItemColorLetter,
    } = useContext(StakingItemContext);
    const { data: stakingitem } = useStakingItem(animalType);
    const [availableStakingItem, setAvailableStakingItem] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const singleAssetText = coupons > 0 && price > 0 ? '' : '_single';
    if (!animalDetails?.name) throw Error(`missing ${animalType}`);

    useEffect(() => {
        if (stakingitem) {
            const listStakingItem = Object.keys(stakingitem).filter((key) => stakingitem[key] > 0);
            setAvailableStakingItem(listStakingItem);
            const defaultStakingItems = Object.keys(animalProps!.colors);
            if (listStakingItem.length === 0 && isJackpot(animalDetails)) {
                setAvailableStakingItem(defaultStakingItems);
                setSelectedValue(defaultStakingItems[0]);
                changeStakingItemColorLetter(defaultStakingItems[0]);
            } else if (listStakingItem.length >= 1) {
                setSelectedValue(listStakingItem[0]);
                changeStakingItemColorLetter(listStakingItem[0]);
            }
        }
    }, [animalDetails, stakingitem, animalProps, changeStakingItemColorLetter]);

    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
        changeStakingItemColorLetter(value);
    };
    const mappedPerchItems = () =>
        availableStakingItem.map((index) => {
            const stakingitemColor = `#${animalProps?.colors[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: stakingitemColor }}>
                            <ShowStakingItem colorLetter={index} animalType={animalType} />
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot(animalDetails)) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {t(`farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_select`)}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasStakingItems })}>
                    {userHasStakingItems
                        ? t(`farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_title`)
                        : t(`farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_title`)}
                </Title>
                {!userHasStakingItems && (
                    <p>
                        {t(
                            `farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_text${singleAssetText}`,
                            {
                                eggValue: price,
                                vEggsValue: coupons,
                                value: Math.max(price, coupons),
                                asset: price > 0 ? 'EGG' : 'vEGG',
                            },
                        )}
                    </p>
                )}
            </ContentBlock>
        );
    }

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <ShowStakingItem colorLetter={stakingItemColorLetter} animalType={animalType} />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasStakingItems })}>
                {userHasStakingItems
                    ? t(`farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_title`)
                    : t(`farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_title`)}
            </Title>

            {!userHasStakingItems && (
                <p>
                    {t(
                        `farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_text${singleAssetText}`,
                        {
                            eggValue: price.toFixed(2),
                            vEggsValue: coupons.toFixed(2),
                            value: Math.max(price, coupons).toFixed(2),
                            asset: price > 0 ? 'EGG' : 'vEGG',
                        },
                    )}
                </p>
            )}
        </ContentBlock>
    );
};

export default ListStakingItems;
