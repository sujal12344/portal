import { FC, useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { isJackpot } from '$shared/domain/ducks';
import { AnimalType } from '$shared/types/animals';
import { CANINE_COLORS } from '$shared/constants/canines';
import { FELINE_COLORS } from '$shared/constants/felines';

import Title from '$/components/common/Title';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import { DockingContext, useDocking, useDockingPrice } from '$/hooks/items/UseDocking';
import { useAnimalDetails } from '$/hooks/animals';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';

import st from './listDockings.module.scss';
import SelectedButton from '../SelectButton/SelectButton';
import ShowDocking from '../ShowDocking';

type ListDockingsProps = {
    animalType: AnimalType;
};

const ListDockings: FC<ListDockingsProps> = ({ animalType }: ListDockingsProps) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: animalDetails } = useAnimalDetails(nftId, animalType);
    const { t } = useTranslation();
    const {
        userHasDockings,
        dockingColor: backgroundColor,
        dockingColorLetter,
        changeDockingColorLetter,
    } = useContext(DockingContext);
    const { data: docking } = useDocking(animalType);
    const [availableDocking, setAvailableDocking] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const { data: price } = useOracleStaticValue('caninePerchFee');
    const { data: dockingPrice } = useDockingPrice(Number(price));
    const discountedPrice = useDiscountedPrice(price);
    if (!animalDetails?.name) throw Error(`missing ${animalType}`);

    useEffect(() => {
        if (docking) {
            const listDocking = Object.keys(docking).filter((key) => docking[key] > 0);
            setAvailableDocking(listDocking);
            if (listDocking.length === 0 && isJackpot(animalDetails)) {
                setAvailableDocking(['A', 'B', 'C', 'D']);
            }
        }
    }, [animalDetails, docking]);

    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
        changeDockingColorLetter(value);
    };
    const mappedPerchItems = () =>
        availableDocking.map((index) => {
            const dockingColor = `#${animalType === AnimalType.CANINES ? CANINE_COLORS[index] : FELINE_COLORS[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: dockingColor }}>
                            {ShowDocking(index)}
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot(animalDetails)) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {t('canine_page.farming_tab.docking.with_perch_select')}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasDockings })}>
                    {userHasDockings
                        ? t('canine_page.farming_tab.docking.with_docking_title')
                        : t('canine_page.farming_tab.docking.without_docking_title')}
                </Title>
                {!userHasDockings && (
                    <p>
                        {t('canine_page.farming_tab.docking.without_docking_text', {
                            eggValue: Number(dockingPrice) / 1e8,
                            vEggsValue: Number(discountedPrice?.spentCoupons ?? 0) / 1e8,
                        })}
                    </p>
                )}
            </ContentBlock>
        );
    }

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                {ShowDocking(dockingColorLetter)}
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasDockings })}>
                {userHasDockings
                    ? t('canine_page.farming_tab.docking.with_docking_title')
                    : t('canine_page.farming_tab.docking.without_docking_title')}
            </Title>

            {!userHasDockings && (
                <p>
                    {t('canine_page.farming_tab.docking.without_docking_text', {
                        eggValue: Number(dockingPrice) / 1e8,
                        vEggsValue: Number(discountedPrice?.spentCoupons ?? 0) / 1e8,
                    })}
                </p>
            )}
        </ContentBlock>
    );
};

export default ListDockings;
