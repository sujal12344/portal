import { RentalDuckStatus, RentalplaceView } from '$shared/types/marketplaces';

import usePrice from '$/hooks/exchangers/usePrice';
import { useMarketplaceRentalOffers } from '$/hooks/marketplace-rental';
import Spinner from '$/components/common/Spinner';
import { CardsContainer, Duck } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import useAuth from '$/hooks/useAuth';
import TabsMenu from '$/components/TabsMenu';

import EmptyIssue from '../EmptyIssue';
import RentedItemTooltip from '../RentedItemTooltip';
import { useFilters, usePaginationData } from '../../hooks';
import st from './TabOffers.module.scss';
import DuckFooter from './DuckFooter';
import CardDuckHunt from '../../components/CardDuckHunt';
import useDuckRentHandlers from '../../hooks/useDuckRentHandlers';
import GuaranteeModal from '../../components/GuaranteeModal';
import RentSuccessModal from '../../components/RentSuccessModal';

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
    const eggPrice = usePrice('EGG/USDT');
    const wavesPrice = usePrice('WAVES/USDT');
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

    if (isOffersLoading || !eggPrice || !wavesPrice) {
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
                    console.log(item);
                    return (
                        <Duck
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
                        </Duck>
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
