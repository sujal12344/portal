import cn from 'classnames';
import React, { FC, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UseQueryResult } from 'react-query';
import { useParams } from 'react-router-dom';

import { DUCK_COLORS } from '$shared/constants';
import { isJackpot } from '$shared/domain/ducks';

import imgPerch from '$/assets/svg/perch.svg';
import Title from '$/components/common/Title';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { TUserPerches, usePerchPrice } from '$/hooks/items/UsePerches';
import { useVPerchPrice } from '$/hooks/items/useVPerches';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import { getVPerchUrl } from '$/utils/cards';

import SelectedButton from '../SelectButton/SelectButton';
import st from './listPerches.module.scss';

interface ListPerchesProps {
    perchesList: () => UseQueryResult<Record<string, number>>;
    perchContext: React.Context<TUserPerches>;
    isVeggFarming: boolean;
}

const ListPerches: FC<ListPerchesProps> = ({ perchesList, perchContext, isVeggFarming }) => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: duckDetails } = nftId ? useDuckDetailsV2(nftId) : { data: undefined };
    const { t } = useTranslation();
    const { userHasPerches, perchColor: backgroundColor, changePerchColorLetter } = useContext(perchContext);
    const { data: perches } = perchesList();
    const { data: perchPrice } = usePerchPrice();
    const { data: vPerchPrice } = useVPerchPrice();

    const [availablePerch, setAvailablePerch] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');
    const imgVPerch = getVPerchUrl();
    const isTypePerch = isVeggFarming ? imgVPerch : imgPerch;
    if (!duckDetails?.name) throw Error('missing duck');

    const titleInfoPerchJackpot = isVeggFarming
        ? t('duckpage.farming_tab.vperch.with_vperch_select')
        : t('duckpage.farming_tab.perch.with_perch_select');

    const userHasPerchTitle = isVeggFarming
        ? t('duckpage.farming_tab.vperch.with_vperch_title')
        : t('duckpage.farming_tab.perch.with_perch_title');
    const userHasNotPerchTitle = isVeggFarming
        ? t('duckpage.farming_tab.vperch.without_vperch_title')
        : t('duckpage.farming_tab.perch.without_perch_title');
    const userHasNoPerchText = isVeggFarming
        ? t('duckpage.farming_tab.vperch.without_vperch_text', { eggValue: Number(vPerchPrice) / 1e8 })
        : t('duckpage.farming_tab.perch.without_perch_text', { eggValue: Number(perchPrice?.perchPriceForUser) / 1e8 });

    useEffect(() => {
        if (perches) {
            const listP = Object.keys(perches).filter((key) => perches[key] > 0);
            setAvailablePerch(listP);
            if (listP.length === 0 && isJackpot(duckDetails)) {
                setAvailablePerch(['B', 'R', 'Y', 'G']);
            }
        }
    }, [duckDetails, perches]);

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
