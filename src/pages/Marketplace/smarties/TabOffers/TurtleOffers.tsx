import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { ITurtleDetailsV2 } from '$shared/types/turtles';
import { AnimalType } from '$shared/types/animals';

import { CardsContainer, Turtle } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Spinner from '$/components/common/Spinner';
import { ROUTES } from '$/constants';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useFilteredOffers, useFilters, useInstantBuy, usePaginationData, useSortedItems } from '../../hooks';
import useFilteredGenes from '../../hooks/useFilteredGenes';
import CardContent from '../CardContent';
import EmptyIssue from '../EmptyIssue';
import UnusedItemTooltip from '../UnusedItemTooltip';
import st from './TabOffers.module.scss';
import getFooterConfig from './config';
import { useTranslation } from 'react-i18next';

const TurtleOffers = (): JSX.Element => {
    const { userAddress } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;

    const { currentParam: dealType } = useFilters('dealType');
    const { currentParam: strategy } = useFilters('strategy');

    const { price: eggPrice, error: eggError } = usePrice('EGG/USDT');
    const { price: wavesPrice, error: wavesError } = usePrice('WAVES/USDT');
    const { isLoading: isOffersLoading, data: { turtles } = {} } = useMarketplaceOffers();
    const { instantBuy } = useInstantBuy();

    const filteredOffers = useFilteredOffers(turtles);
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
        (data: {
            auctionId: auctionId;
            assetId: assetId;
            instantPrice: number;
            eggSell: boolean;
            animalType?: AnimalType;
        }) => {
            if (!userAddress) {
                navigate(ROUTES.LOGIN);
                return;
            }
            instantBuy({ ...data });
        },
    );

    if (isOffersLoading || (!eggPrice && !eggError) || (!wavesPrice && !wavesError)) {
        return <Spinner className={st.spinner} />;
    }

    if (!offers.length) {
        return <EmptyIssue animalType={animalType} />;
    }

    return (
        <>
            {(wavesError || eggError) && <span style={{ margin: '10px' }}>{t('marketplace.exchange_error')}</span>}
            <CardsContainer className={st.cardsContainer}>
                {offersOnPage.map((item) => {
                    const { assetId, strategy: itemStrategy } = item;

                    const footer = getFooterConfig({
                        isArtefact: false,
                        item,
                        owner: item.owner,
                        address: userAddress,
                        dealType,
                        eggPrice,
                        history: location.state?.history || [],
                        strategy,
                        wavesPrice,
                        animalType: AnimalType.TURTLES,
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
