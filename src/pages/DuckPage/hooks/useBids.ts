import { useMemo } from 'react';
import { useLocation, useParams } from 'react-router-dom';

import { WAVES_DECIMALS } from '$shared/constants';
import { IAuctionBidForAsset } from '$shared/types';
import { AnimalType } from '$shared/types/animals';

import { useAnimalDetailsV2 } from '$/hooks/animals';
import useFetchAnimalOnRental from '$/hooks/animals/useFetchAnimalOnRental';
import useBidsForAsset from '$/hooks/auctions/useBidsForAsset';
import useDuckDetailsV2 from '$/hooks/duck/useDuckDetailsV2';
import { useTurtleDetailsV2 } from '$/hooks/turtle';
import { getSellAssetName } from '$/utils/ducks';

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
    const { nftId = '' } = useParams<{ nftId: string }>();
    const { pathname } = useLocation();
    const animalName = pathname.split('/')[1].toUpperCase() as AnimalType;

    const { data: duckData } = useDuckDetailsV2(animalName === AnimalType.DUCKS ? nftId : '');
    const { data: turtleData } = useTurtleDetailsV2(animalName === AnimalType.TURTLES ? nftId : '');
    const { data: animalData } = useAnimalDetailsV2(
        animalName === AnimalType.CANINES || animalName === AnimalType.FELINES ? nftId : '',
        animalName,
    );
    const onSale = duckData?.onSale || turtleData?.onSale || animalData?.onSale;
    const { data: rentalData } = useFetchAnimalOnRental(onSale ? nftId : '');
    const { data: newBids = [] } = useBidsForAsset(nftId);
    const auctionId = rentalData?.auctionId;
    const eggSell = rentalData?.eggSell;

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
