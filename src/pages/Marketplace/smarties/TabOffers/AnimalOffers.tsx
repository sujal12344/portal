import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { AnimalType, IAnimalDetailsV2 } from '$shared/types/animals';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { singularize } from '$shared/utils';

import { Animal, CardsContainer, Turtle } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Spinner from '$/components/common/Spinner';
import { ROUTES } from '$/constants';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceOffers } from '$/hooks/marketplace';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useFilteredOffers, useFilters, useInstantBuy, usePaginationData, useSortedItems } from '../../hooks';
import useFilteredGenes from '../../hooks/useFilteredGenes';
import { enrichOfferData } from '../../utils';
import CardContent from '../CardContent';
import EmptyIssue from '../EmptyIssue';
import UnusedItemTooltip from '../UnusedItemTooltip';
import st from './TabOffers.module.scss';
import getFooterConfig from './config';
import { useTranslation } from 'react-i18next';

const AnimalOffers = (): JSX.Element => {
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
    const { isLoading: isOffersLoading, data = {} } = useMarketplaceOffers();
    const animalsOnSale = useMemo(
        () => data[animalType]?.map((animal) => enrichOfferData(wavesPrice, eggPrice, animal)),
        [animalType, data, eggPrice, wavesPrice],
    );
    const { instantBuy } = useInstantBuy();
    const filteredOffers = useFilteredOffers(animalsOnSale);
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

    if (isOffersLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (!offers.length) {
        return <EmptyIssue animalType={animalType} />;
    }

    return (
        <>
            {(wavesError || eggError || !wavesPrice || !eggPrice) && (
                <span style={{ margin: '10px' }}>{t('marketplace.exchange_error')}</span>
            )}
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
                        strategy,
                        wavesPrice,
                        animalType: singularize(animalType).toUpperCase() as AnimalType,
                        handleInstantBuy,
                        history: location.state?.history || [],
                    });

                    if (animalType === 'turtles') {
                        return (
                            <Turtle
                                isAuth
                                key={assetId}
                                params={item as unknown as ITurtleDetailsLocked}
                                footer={footer}
                                overlay={<UnusedItemTooltip {...itemStrategy} />}
                            >
                                <CardContent data={itemStrategy} />
                            </Turtle>
                        );
                    }

                    return (
                        <Animal
                            isAuth
                            key={assetId}
                            params={item as unknown as IAnimalDetailsV2}
                            footer={footer}
                            overlay={<UnusedItemTooltip {...itemStrategy} />}
                            animalType={singularize(animalType).toUpperCase() as AnimalType}
                        >
                            <CardContent data={itemStrategy} />
                        </Animal>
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

export default AnimalOffers;
