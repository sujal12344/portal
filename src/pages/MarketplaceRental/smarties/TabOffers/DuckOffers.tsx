import { RentalDuckStatus, RentalplaceView } from '$shared/types/marketplaces';

import { CardsContainer } from '$/components/Cards';
import TabsMenu from '$/components/TabsMenu';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Spinner from '$/components/common/Spinner';
import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceRentalOffers } from '$/hooks/marketplace-rental';
import useAuth from '$/hooks/useAuth';
import MarketplaceDuck from '$/components/Cards/DuckMarketplace/DuckMarketplace';

import CardDuckHunt from '../../components/CardDuckHunt';
import GuaranteeModal from '../../components/GuaranteeModal';
import RentSuccessModal from '../../components/RentSuccessModal';
import { useFilters, usePaginationData } from '../../hooks';
import useDuckRentHandlers from '../../hooks/useDuckRentHandlers';
import EmptyIssue from '../EmptyIssue';
import RentedItemTooltip from '../RentedItemTooltip';
import DuckFooter from './DuckFooter';
import st from './TabOffers.module.scss';
import { useTranslation } from 'react-i18next';

const tabs = [
    {
        slug: RentalplaceView.OFFERS,
        title: 'Offers',
    },
    {
        slug: RentalplaceView.MY_DUCKS,
        title: 'My Ducks',
    },
];

const DuckOffers = (): JSX.Element => {
    const { t } = useTranslation();
    const { price: eggPrice, error: eggError } = usePrice('EGG/USDT');
    const { price: wavesPrice, error: wavesError } = usePrice('WAVES/USDT');
    const { currentParam: activeTab, handleChangeParam: setActiveTab } = useFilters('activeTab');

    const { isLoading: isOffersLoading, data: { ducks: offersOnPage, pagination } = {} } = useMarketplaceRentalOffers();
    const { isAuth } = useAuth();
    const { currentPage, pagesNumber, handlePrevPageClick, handleNextPageClick, handleOnPageClick } = usePaginationData(
        pagination?.totalSize ?? 0,
    );

    const {
        handleRent,
        handleClaimBack,
        isModalOpened,
        closeModal,
        onSubmit,
        rentedDuck,
        closeSuccessModal,
        successModalOpened,
    } = useDuckRentHandlers();

    if (isOffersLoading || (!eggPrice && !eggError) || (!wavesPrice && !wavesError)) {
        return <Spinner className={st.spinner} />;
    }

    if (!offersOnPage?.length) {
        return (
            <>
                {isAuth && (
                    <div className={st.tabButtons}>
                        <TabsMenu
                            withoutScrollOnMobile
                            items={tabs}
                            current={activeTab}
                            onChange={setActiveTab}
                            className={st.tabs}
                            tabClassName={st.tab}
                        />
                    </div>
                )}
                <EmptyIssue />
            </>
        );
    }

    return (
        <>
            {(wavesError || eggError) && <span style={{ margin: '10px' }}>{t('marketplace.exchange_error')}</span>}
            {isAuth && (
                <div className={st.tabButtons}>
                    <TabsMenu
                        withoutScrollOnMobile
                        items={tabs}
                        current={activeTab}
                        onChange={setActiveTab}
                        className={st.tabs}
                        tabClassName={st.tab}
                    />
                </div>
            )}

            <CardsContainer className={st.cardsContainer}>
                {offersOnPage.map((item) => {
                    const { assetId, strategy: itemStrategy, status } = item;
                    if (!assetId) return;
                    return (
                        <MarketplaceDuck
                            isAuth
                            key={assetId}
                            params={item}
                            footer={DuckFooter({
                                activeTab,
                                item,
                                onRent: handleRent,
                                onClaimBack: handleClaimBack,
                            })}
                            secondSectionClassName={st.duck}
                            overlay={status === RentalDuckStatus.RENTED && <RentedItemTooltip {...itemStrategy} />}
                        >
                            <CardDuckHunt itemStrategy={itemStrategy} />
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

            <GuaranteeModal
                isOpen={isModalOpened}
                closeModal={closeModal}
                submit={onSubmit}
                generation={rentedDuck?.generation}
            />

            {rentedDuck && (
                <RentSuccessModal closeModal={closeSuccessModal} isOpen={successModalOpened} duck={rentedDuck} />
            )}
        </>
    );
};

export default DuckOffers;
