import { useMemo } from 'react';
import { useLocation, useParams } from 'react-router-dom';

import { IAuctionBidForAsset } from '$shared/types';
import { WAVES_DECIMALS } from '$shared/constants';

import useBidsForAsset from '$/hooks/auctions/useBidsForAsset';
import { useDuckDetails } from '$/hooks/duck';
import { getSellAssetName } from '$/utils/ducks';
import { useTurtleDetails } from '$/hooks/turtle';

type TBid = {
    amount: number;
    auctionId: string;
    bidId: string;
};

const getHighestBid = (currentAuctionBids: TBid[]): TBid => {
    const filtered = currentAuctionBids.filter((item) => item && item.amount > 0);
    const sorted = [...filtered].sort((a, b) =>
        parseInt(String(a.amount), 10) > parseInt(String(b.amount), 10) ? -1 : 1,
    );

    return sorted[0];
};

const getHighestBidAmount = (currentAuctionBids: TBid[]): number | string => {
    const highestBid = getHighestBid(currentAuctionBids);
    return highestBid ? highestBid.amount : '—';
};

type TUseBids = {
    isBids: boolean;
    bids: IAuctionBidForAsset[];
    previousAuctionBids: IAuctionBidForAsset[];
    bidsCount: number;
    highestBid: TBid;
    highestBidValue: string;
};

const useBids = (): TUseBids => {
    const { nftId } = useParams<{ nftId: string }>();
    const { pathname } = useLocation();

    const isDuck = pathname.includes('duck');

    const { data: { auctionId: duckAuctionId, eggSell: duckEggSell } = {} } = useDuckDetails(isDuck ? nftId : '');
    const { data: { auctionId: turtleAuctionId, eggSell: turtleEggSell } = {} } = useTurtleDetails(isDuck ? '' : nftId);
    const { data: newBids = [] } = useBidsForAsset(nftId);

    const auctionId = isDuck ? duckAuctionId : turtleAuctionId;
    const eggSell = isDuck ? duckEggSell : turtleEggSell;

    const bids = useMemo(
        () => newBids.filter(({ auctionId: bidAuctionId, status }) => bidAuctionId === auctionId && status === 'open'),
        [auctionId, newBids],
    );

    const bidsCount = bids.length;
    const highestBidAmount = useMemo(() => getHighestBidAmount(bids), [bids]);
    const highestBidValue = bidsCount
        ? `${(Number(highestBidAmount) / WAVES_DECIMALS).toFixed(3)} ${getSellAssetName(eggSell)}`
        : '—';

    return {
        isBids: Boolean(bidsCount),
        bids,
        bidsCount,
        highestBid: getHighestBid(bids),
        highestBidValue,
        previousAuctionBids: newBids.filter((bid) => bid.auctionId !== auctionId),
    };
};

export default useBids;
