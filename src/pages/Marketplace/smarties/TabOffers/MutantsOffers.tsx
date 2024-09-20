import React, { useMemo } from 'react';
import { useHistory, useLocation } from 'react-router-dom';

import { ICachedMarketplaceDuck } from '$shared/types';
import { IMutantDetailsV2 } from '$shared/types/mutants';

import useAuth from '$/hooks/useAuth';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import { ROUTES } from '$/constants';
import Spinner from '$/components/common/Spinner';
import { CardsContainer } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Mutant from '$/components/Cards/Mutant';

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

const MutantsOffers = (): JSX.Element => {
    const { userAddress } = useAuth();
    const history = useHistory();
    const location = useLocation();
    const { currentParam: dealType } = useFilters('dealType');
    const { currentParam: strategy } = useFilters('strategy');

    const eggPrice = usePrice('EGG/USDT');
    const wavesPrice = usePrice('WAVES/USDT');
    const { isLoading: isOffersLoading, data: { mutants } = {} } = useMarketplaceOffers();
    const { instantBuy } = useInstantBuy();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;
    const mutantsOnSale = useMemo(
        () => mutants?.map((mutant) => enrichOfferData(wavesPrice, eggPrice, mutant)),
        [mutants, eggPrice, wavesPrice],
    );

    const filteredOffers = useFilteredOffers(mutantsOnSale as TFilteredOffers[] | undefined);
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
                        <Mutant
                            isAuth
                            key={assetId}
                            params={item as unknown as IMutantDetailsV2}
                            footer={footer}
                            overlay={<UnusedItemTooltip {...itemStrategy} />}
                        >
                            <CardContent data={itemStrategy} />
                        </Mutant>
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

export default MutantsOffers;
