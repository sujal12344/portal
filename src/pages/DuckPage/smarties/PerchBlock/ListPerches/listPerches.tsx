import { UseQueryResult } from '@tanstack/react-query';
import cn from 'classnames';
import { FC, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';

import { DUCK_COLORS } from '$shared/constants';
import { isJackpot } from '$shared/domain/ducks';

import Title from '$/components/common/Title';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { TUserPerches } from '$/hooks/items/UsePerches';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import { getVPerchUrl } from '$/utils/cards';

import useDiscountedPrice from '$/hooks/balances/useDiscountedPrice';
import useOracleStaticValue from '$/hooks/oracle/useOracleStaticValue';
import useMistletoe from '$/pages/AnimalPage/hooks/useMistletoe';
import { toEggs } from '$shared/domain/amounts';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import SelectedButton from '../SelectButton/SelectButton';
import st from './listPerches.module.scss';

interface ListPerchesProps {
    perchesList: () => UseQueryResult<Record<string, number>>;
    perchContext: React.Context<TUserPerches>;
    isVeggFarming: boolean;
}

const imgPerch = '/svg/perch.svg';
const ListPerches: FC<ListPerchesProps> = ({ perchesList, perchContext, isVeggFarming }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: duckDetails, isLoading } = useDuckDetailsV2(nftId ?? '');
    const { t } = useTranslation('AnimalPage');
    const { userHasPerches, perchColor: backgroundColor, changePerchColorLetter } = useContext(perchContext);
    const { data: perches } = perchesList();
    const { data: perchPrice } = useOracleStaticValue('perchFee');
    const { data: vPerchPrice } = useOracleStaticValue('veggPerchFee');

    const { owner } = duckDetails as IDuckDetailsLocked;
    const { data: isMistleToeStaked } = useMistletoe(owner);

    const [availablePerch, setAvailablePerch] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const imgVPerch = getVPerchUrl();
    const isTypePerch = isVeggFarming ? imgVPerch : imgPerch;

    const titleInfoPerchJackpot = isVeggFarming
        ? t('farming_tab.vperch.with_vperch_select')
        : t('farming_tab.perch.with_perch_select');

    const userHasPerchTitle = isVeggFarming
        ? t('farming_tab.vperch.with_vperch_title')
        : t('farming_tab.perch.with_perch_title');
    const userHasNotPerchTitle = isVeggFarming
        ? t('farming_tab.vperch.without_vperch_title')
        : t('farming_tab.perch.without_perch_title');

    const vPerchTranslationKey = 'farming_tab.vperch.without_vperch_text_no_discount';

    const { originalPrice = 0, spentCoupons = 0 } = useDiscountedPrice(perchPrice);
    const totalPrice = isMistleToeStaked ? originalPrice * 0.9 : originalPrice;
    const discount = Math.min(spentCoupons, totalPrice);
    const perchPriceForUser = totalPrice - discount;

    const perchTranslationKey = (() => {
        if (perchPriceForUser <= 0 && discount > 0) {
            return 'farming_tab.perch.without_perch_text_full_discount';
        } else if (perchPriceForUser <= 0 && discount === 0) {
            return 'farming_tab.perch.without_perch_text_no_discount';
        } else {
            return 'farming_tab.perch.without_perch_text_with_discount';
        }
    })();

    const userHasNoPerchText = isVeggFarming
        ? t(vPerchTranslationKey, {
              eggValue: toEggs(vPerchPrice as integer).toFixed(2),
          })
        : t(perchTranslationKey, {
              eggValue: toEggs(perchPriceForUser as integer).toFixed(2),
              vEggsValue: toEggs(discount as integer).toFixed(2),
          });

    useEffect(() => {
        if (perches) {
            const listP = Object.keys(perches).filter((key) => perches[key] > 0);
            setAvailablePerch(listP);
            const defaultPerches = ['B', 'R', 'Y', 'G'];
            if (listP.length === 0 && duckDetails && isJackpot(duckDetails)) {
                setAvailablePerch(defaultPerches);
                setSelectedValue(defaultPerches[0]);
                changePerchColorLetter(defaultPerches[0]);
            } else if (listP.length >= 1) {
                setSelectedValue(listP[0]);
                changePerchColorLetter(listP[0]);
            }
        }
    }, [duckDetails, perches, changePerchColorLetter]);

    if (isLoading || !duckDetails?.name) {
        return null;
    }

    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
        changePerchColorLetter(value);
    };
    const mappedPerchItems = () =>
        availablePerch.map((index) => {
            const perchColor = `#${DUCK_COLORS[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: perchColor }}>
                            <img src={isTypePerch} alt="Perch" />
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot(duckDetails)) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {titleInfoPerchJackpot}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasPerches })}>
                    {userHasPerches ? userHasPerchTitle : userHasNotPerchTitle}
                </Title>
                {!userHasPerches && <p>{userHasNoPerchText}</p>}
            </ContentBlock>
        );
    }

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <img src={isTypePerch} alt="" />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasPerches })}>
                {userHasPerches ? userHasPerchTitle : userHasNotPerchTitle}
            </Title>
            {!userHasPerches && <p>{userHasNoPerchText}</p>}
        </ContentBlock>
    );
};

export default ListPerches;
