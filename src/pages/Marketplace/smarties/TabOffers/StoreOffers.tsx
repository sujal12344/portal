import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useRecoilValue } from 'recoil';
import cn from 'classnames';
import { useLocation } from 'react-router';

import type { ArtefactType, DirectMarketItemData } from '$shared/types';
import { entries } from '$shared/utils';

import Spinner from '$/components/common/Spinner';
import { CardsContainer } from '$/components/Cards';
import useDirectMarketItems from '$/hooks/direct-market/useDirectMarketItems';
import { groupBy } from '$/utils/functional';

import { cosmeticItemsUpdatingAtom } from '../../state/updates';
import useFilteredDirectItems from '../../hooks/useFilteredDirectItems';
import EmptyIssue from '../EmptyIssue';
import DirectMarketOffer from '../DirectMarketOffer';
import st from './TabOffers.module.scss';

const initialData = new Map<ArtefactType, DirectMarketItemData>();

const StoreOffers: React.FC = () => {
    const { t } = useTranslation();
    const { isLoading, isFetching, data: items = initialData } = useDirectMarketItems();
    const isUpdating = useRecoilValue(cosmeticItemsUpdatingAtom);
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;

    const itemsOnSale = useMemo(() => (items ? [...items.values()] : []), [items]);
    const filteredItems = useFilteredDirectItems(itemsOnSale);
    const groupedItems = useMemo(() => groupBy(({ group }) => group, filteredItems), [filteredItems]);

    if (isLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (!filteredItems.length) {
        return <EmptyIssue animalType={animalType} />;
    }

    return (
        <>
            {entries(groupedItems).map(([groupName, group]) => (
                <CardsContainer
                    key={groupName}
                    header={t(`marketplace.connection_type.${groupName.toLowerCase()}`)}
                    className={cn(st.cosmeticCardsContainer, { [st.fetching]: isUpdating || isFetching })}
                >
                    {group.map(({ itemType }) => (
                        <DirectMarketOffer key={itemType} itemType={itemType} />
                    ))}
                </CardsContainer>
            ))}
        </>
    );
};

export default StoreOffers;
