import cn from 'classnames';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router';
import { useRecoilValue } from 'recoil';

import type { ArtefactType, DirectMarketItemData } from '$shared/types';
import { entries } from '$shared/utils';

import { CardsContainer } from '$/components/Cards';
import Spinner from '$/components/common/Spinner';
import Title from '$/components/common/Title';
import TooltipItem from '$/components/old-pages/Portfolio/TooltipItem';
import useDirectMarketItems from '$/hooks/direct-market/useDirectMarketItems';
import useMantles from '$/hooks/items/useMantles';
import { groupBy } from '$/utils/functional';
import { toEggs } from '$shared/domain/amounts';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { couponsQueryKey } from '$/hooks/balances/useCoupons';
import { mantlesQueryKey } from '$/hooks/items/useMantles';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import transactionService from '$/services/api/transaction';
import { authService } from '$/services/authentication';
import { showSuccessMessage } from '$/services/utils';
import showError from '$/utils/showError';

import useFilteredDirectItems from '../../hooks/useFilteredDirectItems';
import { cosmeticItemsUpdatingAtom } from '../../state/updates';
import DirectMarketOffer from '../DirectMarketOffer';
import EmptyIssue from '../EmptyIssue';
import st from './TabOffers.module.scss';
import artefact_st from '$/components/Cards/Artefact/Artefact.module.scss';
import style from '../DirectMarketOffer/DirectMarketOffer.module.scss';
import { Card } from '$/components/Cards/Card';

const initialData = new Map<ArtefactType, DirectMarketItemData>();

const StoreOffers: React.FC = () => {
    const { t } = useTranslation('MarketplacePage');
    const { isLoading, isFetching, data: items = initialData } = useDirectMarketItems();
    const { data: mantles = [], isLoading: isMantlesLoading } = useMantles();
    const isUpdating = useRecoilValue(cosmeticItemsUpdatingAtom);
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;

    const itemsOnSale = useMemo(() => (items ? [...items.values()] : []), [items]);
    const filteredItems = useFilteredDirectItems(itemsOnSale);
    const groupedItems = useMemo(() => groupBy(({ group }) => group, filteredItems), [filteredItems]);

    if (isLoading || isMantlesLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (!filteredItems.length && !mantles.length) {
        return <EmptyIssue animalType={animalType} />;
    }

    return (
        <>
            {entries(groupedItems).map(([groupName, group]) => (
                <CardsContainer
                    key={groupName}
                    header={t(`connection_type.${groupName.toLowerCase()}`)}
                    className={cn(st.cosmeticCardsContainer, { [st.fetching]: isUpdating || isFetching })}
                >
                    {group.map(({ itemType }) => (
                        <DirectMarketOffer key={`${itemType}-${groupName}`} itemType={itemType} />
                    ))}
                </CardsContainer>
            ))}

            <CardsContainer
                key="MANTLE"
                header={t('connection_type.mantle')}
                className={cn(st.cosmeticCardsContainer, { [st.fetching]: isUpdating || isFetching })}
            >
                <MantleMarketOffer />
            </CardsContainer>
        </>
    );
};

const MantleMarketOffer = () => {
    const { t } = useTranslation(['MarketplacePage', 'translations'], { nsMode: 'fallback' });

    const isUpdating = useRecoilValue(cosmeticItemsUpdatingAtom);

    const { userAddress, authType, needAuth } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache(couponsQueryKey(userAddress), mantlesQueryKey(userAddress));
    const mantlePrice = toEggs(pricesAndBalanceService.MANTLE_PRICE);

    const handleBuy = useEffectiveCallback(async () => {
        if (needAuth() || isUpdating) {
            return;
        }

        try {
            const { waitForTransaction } = await transactionService.invokeAuthService(
                authService.buyMantle,
                authType,
                pricesAndBalanceService.MANTLE_PRICE,
            );

            await waitForTransaction();
            await invalidateQueryCache();

            showSuccessMessage(t, 'you_bought_mantle');
        } catch (err) {
            showError(err, t);
        }
    });

    return (
        <Card
            isAuth
            className={`${style.artefact} marketplace-store-items-event`}
            coverClassName={style.cover}
            cover={<img src="/ducks/artefacts/mantle.svg" alt="Mantle" />}
            footer={{
                text: t('artefact.buy', {
                    instantBuyPrice: mantlePrice,
                    asset: 'EGG',
                }),
                buttonClassName: style.button,
                disabled: isUpdating,
            }}
            onClick={handleBuy}
        >
            <Title as="h3" size="h2" className={artefact_st.titleContainer}>
                {t('mantle.mantle')}
                <TooltipItem
                    content={t('common.mantle_tooltip', { lvl: mantlePrice })}
                    id={`mantle_lvl_${mantlePrice}`}
                    placement="top"
                >
                    <div className={cn('bg-gray duck-badge generation level-tag', artefact_st.badge)}>
                        {`${mantlePrice} LVL `}
                        <i className="fas fa-arrow-alt-circle-up" />
                    </div>
                </TooltipItem>
            </Title>
        </Card>
    );
};

export default StoreOffers;
