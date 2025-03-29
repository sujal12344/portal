import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { CardsContainer } from '$/components/Cards';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Title from '$/components/common/Title';
import usePagination from '$/hooks/url-params/usePagination';

import st from './MyBidsPage.module.scss';
import paginationAtom from './state/pagination';
import useAuctions from '$/hooks/marketplace/useAuctions';
import useUserBids from '$/hooks/auctions/useUserBids';
import useAuth from '$/hooks/useAuth';
import Spinner from '$/components/common/Spinner';
import BidItem from './smarties/BidItem';

const TabBids: FC = () => {
    const { userAddress } = useAuth();
    const { t } = useTranslation();
    const { data: userBIds = [] } = useUserBids(userAddress);
    const bidsAuctionIds = userBIds?.map((bid) => bid.auctionId);
    const { data: auctionsWithUserBids = [], isLoading: isBidsLoading } = useAuctions(bidsAuctionIds, false);

    const {
        itemsOnPage: bidsOnPage,
        currentPage,
        pagesNumber,
        prevPage,
        nextPage,
        goTo,
    } = usePagination(auctionsWithUserBids, paginationAtom, { itemsPerPage: 16 });

    if (isBidsLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (!auctionsWithUserBids.length) {
        return (
            <div>
                <Title className={st.emptyText}>{t('my_bids.empty_issue')}</Title>
            </div>
        );
    }

    return (
        <>
            <CardsContainer className={st.cardsContainer}>
                {bidsOnPage.map((item) => (
                    <BidItem key={item.assetId} item={item} />
                ))}
            </CardsContainer>

            <CollapsablePagination
                className={st.pagination}
                currentPage={Number(currentPage)}
                pagesNumber={pagesNumber}
                clickOnPrevPage={prevPage}
                clickOnPage={goTo}
                clickOnNextPage={nextPage}
            />
        </>
    );
};

export default TabBids;
