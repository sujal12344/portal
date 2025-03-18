import { useMemo } from 'react';
import { useParams } from 'react-router-dom';

import { WAVES_DECIMALS } from '$shared/constants';
import { IAuctionBidForAsset } from '$shared/types';

import useBidsForAsset from '$/hooks/auctions/useBidsForAsset';
import { getSellAssetName } from '$/utils/ducks';
import useAuctionData from '$/hooks/animals/useAuctionData';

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

    const { data: auctionDetails } = useAuctionData(nftId || '');
    const { data: newBids = [] } = useBidsForAsset(nftId || '');

    const auctionId = auctionDetails?.auctionId;
    const eggSell = auctionDetails?.currency !== 'WAVES';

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
