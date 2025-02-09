import { useMemo } from 'react';

import type { BidStatusType } from '$shared/types';

import usePageData from './usePageData';
import { IAssetAuctionBidDataV2 } from '$shared/types/auctions';

type Filter = {
    status?: BidStatusType;
};

const useCurrentAuctionBids = (filterBy: Filter = {}): IAssetAuctionBidDataV2[] => {
    const { artefact, bids } = usePageData();
    const { status } = filterBy;

    return useMemo(
        () =>
            artefact?.auction?.auctionId
                ? bids.filter((bid) => {
                      const rightAuction = bid.auctionId === artefact?.auction?.auctionId;
                      const rightStatus = status ? bid.status === status : true;

                      return rightAuction && rightStatus;
                  })
                : [],
        [artefact, bids, status],
    );
};

export default useCurrentAuctionBids;
