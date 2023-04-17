import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Spinner from '$/components/common/Spinner';
import CollapsablePagination from '$/components/common/CollapsablePagination';
import Title from '$/components/common/Title';
import { CardsContainer } from '$/components/Cards';
import { useMyBids } from '$/hooks/marketplace';
import usePagination from '$/hooks/url-params/usePagination';

import paginationAtom from './state/pagination';
import BidItem from './smarties/BidItem';
import st from './MyBidsPage.module.scss';

const INITIAL_BIDS = [];

const TabBids: FC = () => {
    const { t } = useTranslation();
    const { isFetching: isBidsLoading, data: bids = INITIAL_BIDS } = useMyBids();

    const {
        itemsOnPage: bidsOnPage,
        currentPage,
        pagesNumber,
        prevPage,
        nextPage,
        goTo,
    } = usePagination(bids, paginationAtom, { itemsPerPage: 16 });

    if (isBidsLoading) {
        return <Spinner className={st.spinner} />;
    }

    if (!bids.length) {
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
