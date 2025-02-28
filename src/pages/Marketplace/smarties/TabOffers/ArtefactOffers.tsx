import { useCallback, useMemo } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { AbstractArtefact, CardsContainer } from '$/components/Cards';
import PeteCard from '$/components/Cards/PeteCard/PeteCard';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Spinner from '$/components/common/Spinner';
import { ROUTES } from '$/constants';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import artefactService from '$/services/api/artefact';
import peteService from '$/services/api/pete';

import { useFilters, useInstantBuy, usePaginationData, useSortedItems } from '../../hooks';
import { EDealTypes, WithUsdAuctionData } from '../../types';
import { enrichAssetData } from '../../utils';
import EmptyIssue from '../EmptyIssue';
import st from './TabOffers.module.scss';
import getFooterConfig from './config';
import AbstractArtefactV2 from '$/components/Cards/Artefact/AbstractArtefactV2';
import { ICachedMarketplaceItem, ICachedMarketplaceItemV2 } from '$shared/types/marketplaces';
import { useTranslation } from 'react-i18next';

const ArtefactOffers = (): JSX.Element => {
    const { userAddress } = useAuth();
    const history = useHistory();
    const location = useLocation();
    const { t } = useTranslation();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;
    const artefactTypes = searchParams.getAll('artefactTypes') as string[];
    const { currentParam: dealType } = useFilters('dealType');
    const { price: eggPrice, error: eggError } = usePrice('EGG/USDT');
    const { price: wavesPrice, error: wavesError } = usePrice('WAVES/USDT');
    const { isLoading: isOffersLoading, data: { items } = {}, data: { petes } = {} } = useMarketplaceOffers();
    const allItems = useMemo(() => [...(items ?? []), ...(petes ?? [])], [items, petes]);
    const { instantBuy } = useInstantBuy();
    const artefactsOnSale = useMemo(
        () => allItems?.map((item) => enrichAssetData(wavesPrice, eggPrice, item)),
        [allItems, eggPrice, wavesPrice],
    );

    const artefacts = useSortedItems(artefactsOnSale);

    const {
        currentPage,
        startPosition,
        endPosition,
        pagesNumber,
        handlePrevPageClick,
        handleNextPageClick,
        handleOnPageClick,
    } = usePaginationData(artefacts.length);

    const artefactsOnPage = useMemo(
        () => artefacts.filter((artefact) => artefactTypes.includes(artefact.name)).slice(startPosition, endPosition),
        [artefacts, endPosition, startPosition, artefactTypes],
    );
    const handleClick = useCallback(
        ({ auctionId, assetId, instantPrice, eggSell }) => {
            if (dealType === EDealTypes.INSTANT) {
                return () => instantBuy({ auctionId, assetId, instantPrice, eggSell });
            }
        },
        [dealType, instantBuy],
    );

    const handleInstantBuy = useEffectiveCallback((data) => {
        if (!userAddress) {
            history.push(ROUTES.LOGIN);
            return;
        }

        instantBuy(data);
    });

    const isPeteItem = (
        item: ICachedMarketplaceItem | ICachedMarketplaceItemV2,
    ): item is ICachedMarketplaceItem & WithUsdAuctionData => {
        return peteService.isPete(item.issuer);
    };

    if (isOffersLoading || (!eggPrice && !eggError) || (!wavesPrice && !wavesError)) {
        return <Spinner className={st.spinner} />;
    }

    if (!artefacts.length) {
        return <EmptyIssue animalType={animalType} />;
    }

    return (
        <>
            {(wavesError || eggError) && <span style={{ margin: '10px' }}>{t('marketplace.exchange_error')}</span>}
            <CardsContainer className={st.cardsContainer}>
                {artefactsOnPage.map((item) => {
                    const { currency, instantPrice } = item.auction || {};
                    const eggSell = currency !== 'WAVES';

                    const footer = getFooterConfig({
                        isArtefact: true,
                        item,
                        owner: item.owner,
                        address: userAddress,
                        dealType,
                        eggPrice,
                        history,
                        wavesPrice,
                        handleInstantBuy,
                    });

                    return isPeteItem(item) ? (
                        <PeteCard
                            isAuth
                            key={item.assetId}
                            nft={peteService.formatPeteData({
                                assetDetails: item,
                                auctionDetails: item.auction,
                                owner: item.owner,
                                type: 'PETE',
                            })}
                            footer={footer}
                            onClick={handleClick({ auctionId: item.auction.auctionId, instantPrice, eggSell })}
                        />
                    ) : (
                        <AbstractArtefactV2
                            isAuth
                            key={item.assetId}
                            artefact={item}
                            footer={footer}
                            onClick={handleClick({ auctionId: item.auction.auctionId, instantPrice, eggSell })}
                        />
                    );
                })}
            </CardsContainer>

            <CollapsablePagination
                className={st.pagination}
                currentPage={Number(currentPage)}
                pagesNumber={pagesNumber}
                clickOnPrevPage={handlePrevPageClick}
                clickOnPage={handleOnPageClick}
                clickOnNextPage={handleNextPageClick}
            />
        </>
    );
};

export default ArtefactOffers;
