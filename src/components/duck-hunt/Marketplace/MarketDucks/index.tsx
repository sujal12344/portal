import { VFC, useMemo } from 'react';

import DECIMALS from '$shared/domain/decimals';

import useMarketplaceDucks from '$/hooks/hunt/useMarketplaceDucks';

import { SortedByEnum } from '../config';
import HuntDuckOnSale from './HuntDuckOnSale';
import st from './MarketDucks.module.scss';
import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';
import { usePaginationData } from '$/pages/Marketplace/hooks';
import CollapsablePagination from '$/components/common/CollapsablePagination';

interface Props {
    maxBudget?: number;
    sortBy: SortedByEnum;
}

const SORT_FUNCTIONS = {
    [SortedByEnum.PRICE]: (a: ICachedMarketplaceDuckV2, b: ICachedMarketplaceDuckV2) =>
        b.auction.instantPrice - a.auction.instantPrice,
    [SortedByEnum.PER_DAY]: () => -1,
    [SortedByEnum.TOTAL]: () => -1,
};

const MarketDucks: VFC<Props> = ({ maxBudget = Infinity, sortBy }) => {
    const { data: ducks = [] } = useMarketplaceDucks();

    const filteredDucks = useMemo(
        () =>
            ducks
                .filter(({ auction }) => auction.instantPrice <= maxBudget * DECIMALS['EGG'])
                .sort(SORT_FUNCTIONS[sortBy]),
        [ducks, maxBudget, sortBy],
    );

    const {
        currentPage,
        startPosition,
        endPosition,
        pagesNumber,
        handlePrevPageClick,
        handleNextPageClick,
        handleOnPageClick,
    } = usePaginationData(filteredDucks.length);

    const offersOnPage = useMemo(
        () => filteredDucks.slice(startPosition, endPosition),
        [endPosition, filteredDucks, startPosition],
    );

    return (
        <>
            <div className={st.mainContainer}>
                {offersOnPage.map((duckParams) => (
                    <HuntDuckOnSale className={st.duck} key={duckParams.assetId} duck={duckParams} />
                ))}
            </div>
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

export default MarketDucks;
