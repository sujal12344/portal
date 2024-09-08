import React, { useMemo } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { ICachedMarketplaceDuck } from '$shared/types';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import useAuth from '$/hooks/useAuth';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROUTES } from '$/constants';
import Spinner from '$/components/common/Spinner';
import { CardsContainer, Turtle } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';

import EmptyIssue from '../EmptyIssue';
import CardContent from '../CardContent';
import UnusedItemTooltip from '../UnusedItemTooltip';
import { useFilteredOffers, useFilters, useInstantBuy, usePaginationData, useSortedItems } from '../../hooks';
import { enrichOfferData } from '../../utils';
import getFooterConfig from './config';
import st from './TabOffers.module.scss';
import useFilteredGenes from '../../hooks/useFilteredGenes';
import { IWithDuckParams, WithUsdAuctionData } from '../../types';

type TFilteredOffers = ICachedMarketplaceDuck & WithUsdAuctionData & IWithDuckParams;

const TurtleOffers = (): JSX.Element => {
    const { userAddress } = useAuth();
    const history = useHistory();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;

    const { currentParam: dealType } = useFilters('dealType');
    const { currentParam: strategy } = useFilters('strategy');

    const eggPrice = usePrice('EGG/USDT');
    const wavesPrice = usePrice('WAVES/USDT');
    const { isLoading: isOffersLoading, data: { turtles } = {} } = useMarketplaceOffers();
    const { instantBuy } = useInstantBuy();

    const turtlesOnSale = useMemo(
        () => turtles?.map((turtle) => enrichOfferData(wavesPrice, eggPrice, turtle)),
        [turtles, eggPrice, wavesPrice],
    );
    const filteredOffers = useFilteredOffers(turtlesOnSale as TFilteredOffers[] | undefined);
    const filterGenes = useFilteredGenes(filteredOffers);
    const offers = useSortedItems(filterGenes);

    const {
        currentPage,
        startPosition,
        endPosition,
        pagesNumber,
        handlePrevPageClick,
        handleNextPageClick,
        handleOnPageClick,
    } = usePaginationData(offers.length);

    const offersOnPage = useMemo(() => offers.slice(startPosition, endPosition), [endPosition, offers, startPosition]);

    const handleInstantBuy = useEffectiveCallback(
        (data: { auctionId: auctionId; assetId: assetId; instantPrice: number; eggSell: boolean }) => {
            if (!userAddress) {
                history.push(ROUTES.LOGIN);
                return;
            }
            instantBuy({ ...data, isTurtle: true });
        },
    );

    if (isOffersLoading || !eggPrice || !wavesPrice) {
        return <Spinner className={st.spinner} />;
    }

    if (!offers.length) {
        return <EmptyIssue animalType={animalType} />;
    }

    return (
        <>
            <CardsContainer className={st.cardsContainer}>
                {offersOnPage.map((item) => {
                    const { assetId, strategy: itemStrategy } = item;

                    const footer = getFooterConfig({
                        isArtefact: false,
                        item,
                        address: userAddress,
                        dealType,
                        eggPrice,
                        history,
                        strategy,
                        wavesPrice,
                        handleInstantBuy,
                    });

                    return (
                        <Turtle
                            isAuth
                            key={assetId}
                            params={item as unknown as ITurtleDetailsV2}
                            footer={footer}
                            overlay={<UnusedItemTooltip {...itemStrategy} />}
                        >
                            <CardContent data={itemStrategy} />
                        </Turtle>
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

export default TurtleOffers;
