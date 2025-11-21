import cn from 'classnames';
import { FC, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UseQueryResult } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';

import { DUCK_COLORS } from '$shared/constants';
import { isJackpot } from '$shared/domain/ducks';

import Title from '$/components/common/Title';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { TUserPerches, usePerchPrice } from '$/hooks/items/UsePerches';
import { useVPerchPrice } from '$/hooks/items/useVPerches';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import { getVPerchUrl } from '$/utils/cards';

import SelectedButton from '../SelectButton/SelectButton';
import st from './listPerches.module.scss';
import { toEggs } from '$shared/domain/amounts';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import useMistletoe from '$/pages/AnimalPage/hooks/useMistletoe';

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
    const { data: perchPrice } = usePerchPrice();
    const { data: vPerchPriceInfo } = useVPerchPrice();
    const vPerchBuyPrice = vPerchPriceInfo?.vPerchPriceForUser ?? vPerchPriceInfo?.price ?? 0;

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

    const vPerchSavedAmount = vPerchPriceInfo?.saved ?? 0;
    const vPerchDiscountedPrice = vPerchBuyPrice;
    const vPerchTranslationKey = (() => {
        if (vPerchDiscountedPrice <= 0 && vPerchSavedAmount > 0) {
            return 'farming_tab.vperch.without_vperch_text_full_discount';
        } else if (vPerchSavedAmount <= 0 && vPerchDiscountedPrice > 0) {
            return 'farming_tab.vperch.without_vperch_text_no_discount';
        } else {
            return 'farming_tab.vperch.without_vperch_text_with_discount';
        }
    })();

    const perchSavedAmount =
        isMistleToeStaked && perchPrice ? perchPrice?.saved - perchPrice?.price * 0.1 : (perchPrice?.saved ?? 0);
    const perchDiscountedPrice = perchPrice?.perchPriceForUser ?? 0;
    const perchTranslationKey = (() => {
        if (perchDiscountedPrice <= 0 && perchSavedAmount > 0) {
            return 'farming_tab.perch.without_perch_text_full_discount';
        } else if (perchSavedAmount <= 0 && perchDiscountedPrice > 0) {
            return 'farming_tab.perch.without_perch_text_no_discount';
        } else {
            return 'farming_tab.perch.without_perch_text_with_discount';
        }
    })();

    const userHasNoPerchText = isVeggFarming
        ? t(vPerchTranslationKey, {
              eggValue: toEggs(vPerchBuyPrice as integer).toFixed(2),
              vEggsValue: toEggs(vPerchSavedAmount).toFixed(2),
          })
        : t(perchTranslationKey, {
              eggValue: toEggs(perchPrice?.perchPriceForUser as integer).toFixed(2),
              vEggsValue: toEggs(perchSavedAmount).toFixed(2),
          });

    useEffect(() => {
        if (perches) {
            const listP = Object.keys(perches).filter((key) => perches[key] > 0);
            setAvailablePerch(listP);
            if (listP.length === 0 && duckDetails && isJackpot(duckDetails)) {
                setAvailablePerch(['B', 'R', 'Y', 'G']);
            }
        }
    }, [duckDetails, perches]);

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
