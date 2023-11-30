import React, { useCallback, useMemo } from 'react';
import { useHistory } from 'react-router-dom';

import useAuth from '$/hooks/useAuth';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import artefactService from '$/services/api/artefact';
import { ROUTES } from '$/constants';
import Spinner from '$/components/common/Spinner';
import { AbstractArtefact, CardsContainer } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import PeteCard from '$/components/Cards/PeteCard/PeteCard';
import peteService from '$/services/api/pete';

import EmptyIssue from '../EmptyIssue';
import { useFilteredArtefacts, useFilters, useInstantBuy, usePaginationData, useSortedItems } from '../../hooks';
import { enrichAssetData } from '../../utils';
import { EDealTypes } from '../../types';
import getFooterConfig from './config';
import st from './TabOffers.module.scss';
import useFilteredPetes from '../../hooks/useFilteredPetes';

const ArtefactOffers = (): JSX.Element => {
    const { userAddress } = useAuth();
    const history = useHistory();

    const { currentParam: dealType } = useFilters('dealType');

    const eggPrice = usePrice('EGG/USDT');
    const wavesPrice = usePrice('WAVES/USDT');
    const { isLoading: isOffersLoading, data: { items } = {}, data: { petes } = {} } = useMarketplaceOffers();

    const { instantBuy } = useInstantBuy();
    const artefactsOnSale = useMemo(
        () => items?.map((item) => enrichAssetData(wavesPrice, eggPrice, item)),
        [items, eggPrice, wavesPrice],
    );
    const petesOnSale = useMemo(
        () => petes?.map((pete) => enrichAssetData(wavesPrice, eggPrice, pete)),
        [petes, eggPrice, wavesPrice],
    );
    const filteredPetes = useFilteredPetes(petesOnSale);
    const filteredArtefacts = useFilteredArtefacts(artefactsOnSale);
    const petesSorted = useSortedItems(filteredPetes);
    const artefacts = useSortedItems(filteredArtefacts);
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
        () => artefacts.slice(startPosition, endPosition),
        [artefacts, endPosition, startPosition],
    );
    const petesOnPage = useMemo(
        () => petesSorted.slice(startPosition, endPosition),
        [endPosition, petesSorted, startPosition],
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

    if (isOffersLoading || !eggPrice || !wavesPrice) {
        return <Spinner className={st.spinner} />;
    }

    if (!artefacts.length && !petesSorted.length) {
        return <EmptyIssue />;
    }

    return (
        <>
            <CardsContainer className={st.cardsContainer}>
                {artefactsOnPage.map((item) => {
                    const { assetId, auction, auctionId } = item;
                    const { eggSell, instantPrice } = auction || {};

                    const footer = getFooterConfig({
                        isArtefact: true,
                        item,
                        address: userAddress,
                        dealType,
                        eggPrice,
                        history,
                        wavesPrice,
                        handleInstantBuy,
                    });

                    return (
                        <AbstractArtefact
                            isAuth
                            key={assetId}
                            artefact={artefactService.formatArtefactData({
                                assetDetails: item,
                                auctionDetails: item.auction,
                                owner: item.owner,
                            })}
                            footer={footer}
                            onClick={handleClick({ auctionId, instantPrice, eggSell })}
                        />
                    );
                })}
                {petesOnPage.map((item) => {
                    const { assetId, auction, auctionId } = item;
                    const { eggSell, instantPrice } = auction || {};

                    const footer = getFooterConfig({
                        isArtefact: true,
                        item,
                        address: userAddress,
                        dealType,
                        eggPrice,
                        history,
                        wavesPrice,
                        handleInstantBuy,
                    });
                    return (
                        <PeteCard
                            isAuth
                            key={assetId}
                            nft={peteService.formatPeteData({
                                assetDetails: item,
                                auctionDetails: item.auction,
                                owner: item.owner,
                                type: 'PETE',
                            })}
                            footer={footer}
                            onClick={handleClick({ auctionId, instantPrice, eggSell })}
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
