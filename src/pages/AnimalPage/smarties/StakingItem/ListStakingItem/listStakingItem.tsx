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
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import { StakingItemContext, useStakingItem, useStakingItemPrice } from '$/hooks/items/UseStakingItem';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';

import SelectedButton from '../SelectButton/SelectButton';
import ShowStakingItem from '../ShowStakingItem';
import st from './listStakingItem.module.scss';
import { findFarmingFeeKey } from '$/pages/AnimalPage/config';

type ListStakingItemsProps = {
    animalType: AnimalType;
};

const ListStakingItems: FC<ListStakingItemsProps> = ({ animalType }: ListStakingItemsProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: animalDetails } = useAnimalDetailsV2(nftId || '', animalType);
    const { t } = useTranslation();
    const stakingItemTranslation = singularize(
        ANIMAL_PROPERTIES.find((animal) => animal.animalType === animalType)?.stakingItem ?? '',
        animalType === AnimalType.TURTLES,
    );
    const {
        userHasStakingItems,
        StakingItemColor: backgroundColor,
        stakingItemColorLetter,
        changeStakingItemColorLetter,
    } = useContext(StakingItemContext);
    const animalName = animalType.toLowerCase();
    const { data: stakingitem } = useStakingItem(animalType);
    const [availableStakingItem, setAvailableStakingItem] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const { data: price } = useOracleStaticValue(findFarmingFeeKey(animalType));
    const { data: stakingItemPrice } = useStakingItemPrice(Number(price));
    const discountedPrice = useDiscountedPrice(price as integer, animalType === AnimalType.TURTLES);
    const animalProps = ANIMAL_PROPERTIES.find((prop) => prop.animalType === animalType);

    if (!animalDetails?.name) throw Error(`missing ${animalType}`);

    useEffect(() => {
        if (stakingitem) {
            const listStakingItem = Object.keys(stakingitem).filter((key) => stakingitem[key] > 0);
            setAvailableStakingItem(listStakingItem);
            if (listStakingItem.length === 0 && isJackpot(animalDetails)) {
                setAvailableStakingItem(Object.keys(animalProps!.colors));
            }
        }
    }, [animalDetails, stakingitem, animalProps]);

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
                    {t(
                        `${animalName}_page.farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_select`,
                    )}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasStakingItems })}>
                    {userHasStakingItems
                        ? t(
                              `${animalName}_page.farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_title`,
                          )
                        : t(
                              `${animalName}_page.farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_title`,
                          )}
                </Title>
                {!userHasStakingItems && (
                    <p>
                        {t(
                            `${animalName}_page.farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_text`,
                            {
                                eggValue: Number(stakingItemPrice) / 1e8,
                                vEggsValue: Number(discountedPrice?.spentCoupons ?? 0) / 1e8,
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
                    ? t(`${animalName}_page.farming_tab.${stakingItemTranslation}.with_${stakingItemTranslation}_title`)
                    : t(
                          `${animalName}_page.farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_title`,
                      )}
            </Title>

            {!userHasStakingItems && (
                <p>
                    {t(
                        `${animalName}_page.farming_tab.${stakingItemTranslation}.without_${stakingItemTranslation}_text`,
                        {
                            eggValue: Number(stakingItemPrice) / 1e8,
                            vEggsValue: Number(discountedPrice?.spentCoupons ?? 0) / 1e8,
                        },
                    )}
                </p>
            )}
        </ContentBlock>
    );
};

export default ListStakingItems;
