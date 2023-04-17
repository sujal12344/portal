import { VFC, useMemo } from 'react';

import DECIMALS from '$shared/domain/decimals';
import { ICachedMarketplaceDuck } from '$shared/types';

import useMarketplaceDucks from '$/hooks/hunt/useMarketplaceDucks';

import { SortedByEnum } from '../config';
import HuntDuckOnSale from './HuntDuckOnSale';
import st from './MarketDucks.module.scss';

interface Props {
    maxBudget?: number;
    sortBy: SortedByEnum;
}

const SORT_FUNCTIONS = {
    [SortedByEnum.PRICE]: (a: ICachedMarketplaceDuck, b: ICachedMarketplaceDuck) =>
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

    return (
        <>
            {filteredDucks.map((duckParams) => (
                <HuntDuckOnSale className={st.duck} key={duckParams.assetId} duck={duckParams} />
            ))}
        </>
    );
};

export default MarketDucks;
