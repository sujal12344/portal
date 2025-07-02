import { useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';
import { AnimalType } from '$shared/types/animals';

import { CardsContainer } from '$/components/Cards';
import MarketplaceDuck from '$/components/Cards/DuckMarketplace/DuckMarketplace';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Spinner from '$/components/common/Spinner';
import { ROUTES } from '$/constants';
import usePrice from '$/hooks/exchangers/usePrice';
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
import useMarketplaceOffersV2 from '$/hooks/marketplace/useMarketplaceOffersV2';

const DuckOffers = (): JSX.Element => {
    const { userAddress } = useAuth();
    const navigate = useNavigate();
    const { t } = useTranslation('MarketplacePage');

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const animalType = searchParams.get('itemType') as string;

    const { currentParam: dealType } = useFilters('dealType');
    const { currentParam: strategy } = useFilters('strategy');

    const { price: eggPrice, error: eggError } = usePrice('EGG/USDT');
    const { price: wavesPrice, error: wavesError } = usePrice('WAVES/USDT');
    const { isLoading: isOffersLoading, data: { ducks } = {} } = useMarketplaceOffersV2();

    const { instantBuy } = useInstantBuy();

    const filteredOffers = useFilteredOffers(ducks);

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

            instantBuy(data);
        },
    );

    if (isOffersLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (!offers.length) {
        return <EmptyIssue animalType={animalType} />;
    }
    const offersOnPageWithUsdPrice = offersOnPage.map((item) => {
        const { owner } = item;

        const footer = getFooterConfig({
            isArtefact: false,
            item,
            owner,
            address: userAddress,
            dealType,
            eggPrice,
            history: location.state?.history || [],
            strategy,
            wavesPrice,
            animalType: AnimalType.DUCKS,
            handleInstantBuy,
        });

        const footerProps = footer.text as { props: { bottomText: string } };
        const usdPrice = parseFloat(footerProps.props?.bottomText?.replace('$', ''));

        if (usdPrice) {
            return {
                item,
                footer,
                usdPrice,
            };
        }

        return {
            item,
            footer,
        };
    });

    return (
        <>
            {((wavesError && !wavesPrice) || (!eggPrice && eggError)) && (
                <span style={{ margin: '10px' }}>{t('exchange_error')}</span>
            )}
            <CardsContainer className={st.cardsContainer}>
                {offersOnPageWithUsdPrice.map(({ item, footer }) => {
                    const { assetId, strategy: itemStrategy } = item as ICachedMarketplaceDuckV2;

                    return (
                        <MarketplaceDuck
                            isAuth
                            key={assetId}
                            params={item as ICachedMarketplaceDuckV2}
                            footer={footer}
                            overlay={<UnusedItemTooltip {...itemStrategy} />}
                        >
                            <CardContent data={itemStrategy} />
                        </MarketplaceDuck>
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

export default DuckOffers;
