import React, { FC, useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { isJackpot } from '$shared/domain/ducks';
import { MUTANT_COLORS } from '$shared/constants/mutants';

import Title from '$/components/common/Title';
import ContentBlock from '$/pages/DuckPage/components/ContentBlock';
import useMutantDetails from '$/hooks/mutant/useMutantDetails';
import { MutariumContext, useMutarium } from '$/hooks/items/useMutariums';

import st from './listMutariums.module.scss';
import SelectedButton from '../SelectButton/SelectButton';
import ShowMutarium from '../ShowMutarium';

const ListMutariums: FC = () => {
    const { nftId } = useParams<{ nftId: string }>();
    const { data } = useMutantDetails(nftId);
    const { t } = useTranslation();
    const {
        userHasMutariums,
        mutariumColor: backgroundColor,
        mutariumColorLetter,
        changeMutariumColorLetter,
    } = useContext(MutariumContext);
    const { data: mutarium } = useMutarium();
    const [availableMutarium, setAvailableMutarium] = useState<string[]>([]);
    const [selectedValue, setSelectedValue] = useState('');

    if (!data?.name) throw Error('missing mutant');
    useEffect(() => {
        if (mutarium) {
            const listMutarium = Object.keys(mutarium).filter((key) => mutarium[key] > 0);
            setAvailableMutarium(listMutarium);
            if (listMutarium.length === 0 && isJackpot({ name: data?.assetDetails?.description || '' })) {
                setAvailableMutarium(['A', 'B', 'C', 'D', 'G']);
            }
        }
    }, [mutarium, data?.assetDetails?.description]);

    const handleButtonClick = (value: string) => {
        setSelectedValue(value);
        changeMutariumColorLetter(value);
    };
    const mappedPerchItems = () =>
        availableMutarium.map((index) => {
            const mutariumColor = `#${MUTANT_COLORS[index]}`;
            return (
                <div key={index}>
                    <SelectedButton value={index} selectedValue={selectedValue} handleButtonClick={handleButtonClick}>
                        <div className={cn(st.perchImageContainer)} style={{ backgroundColor: mutariumColor }}>
                            {ShowMutarium(index)}
                        </div>
                    </SelectedButton>
                </div>
            );
        });
    if (isJackpot({ name: data.assetDetails?.description || '' })) {
        return (
            <ContentBlock className={st.perches}>
                <Title as="p" size="h2" className={cn(st.perchTitle)}>
                    {t('mutantpage.farming_tab.mutarium.with_mutarium_select')}
                </Title>
                <div className={st.listPerches}>{mappedPerchItems()}</div>
                <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasMutariums })}>
                    {userHasMutariums
                        ? t('mutantpage.farming_tab.mutarium.with_mutarium_title')
                        : t('mutantpage.farming_tab.mutarium.without_mutarium_title')}
                </Title>
                {!userHasMutariums && <p>{t('mutantpage.farming_tab.mutarium.without_mutarium_text')}</p>}
            </ContentBlock>
        );
    }

    return (
        <ContentBlock>
            <div className={st.perchImageContainer} style={{ backgroundColor }}>
                {ShowMutarium(mutariumColorLetter)}
            </div>

            <Title as="p" size="h2" className={cn(st.perchTitle, { [st.noPerchText]: !userHasMutariums })}>
                {userHasMutariums
                    ? t('mutantpage.farming_tab.mutarium.with_mutarium_title')
                    : t('mutantpage.farming_tab.mutarium.without_mutarium_title')}
            </Title>

            {!userHasMutariums && <p>{t('mutantpage.farming_tab.mutarium.without_mutarium_text')}</p>}
        </ContentBlock>
    );
};

export default ListMutariums;
