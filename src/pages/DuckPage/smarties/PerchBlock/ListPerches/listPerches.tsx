import React, { FC, useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { isJackpot } from '$shared/domain/ducks';
import { DUCK_COLORS } from '$shared/constants';

import { PerchContext } from '$/hooks/items/UsePerches';
import { usePerches } from '$/hooks/items';
import imgPerch from '$/assets/svg/perch.svg';
import Title from '$/components/common/Title';
import { useDuckDetails } from '$/hooks/duck';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';

import st from './listPerches.module.scss';
import SelectedButton from '../SelectButton/SelectButton';

const ListPerches: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data: duckDetails } = useDuckDetails(nftId);
    const { t } = useTranslation();
    const { userHasPerches, perchColor: backgroundColor, changePerchColorLetter } = useContext(PerchContext);
    const { data: perches } = usePerches();
    const [availablePerch, setAvailablePerch] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');

    if (!duckDetails?.name) throw Error('missing duck');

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
                            {/* Use imgPerch as it is, assuming it doesn't change frequently */}
                            <img src={imgPerch} alt="" />
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot(duckDetails)) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {t('duckpage.farming_tab.perch.with_perch_select')}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasPerches })}>
                    {userHasPerches
                        ? t('duckpage.farming_tab.perch.with_perch_title')
                        : t('duckpage.farming_tab.perch.without_perch_title')}
                </Title>
                {!userHasPerches && <p>{t('duckpage.farming_tab.perch.without_perch_text')}</p>}
            </ContentBlock>
        );
    }

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                <img src={imgPerch} alt="" />
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasPerches })}>
                {userHasPerches
                    ? t('duckpage.farming_tab.perch.with_perch_title')
                    : t('duckpage.farming_tab.perch.without_perch_title')}
            </Title>

            {!userHasPerches && <p>{t('duckpage.farming_tab.perch.without_perch_text')}</p>}
        </ContentBlock>
    );
};

export default ListPerches;
