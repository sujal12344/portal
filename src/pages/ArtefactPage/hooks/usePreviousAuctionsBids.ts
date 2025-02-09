import { useMemo } from 'react';

import type { BidStatusType, IAssetAuctionBidDataV2 } from '$shared/types';

import usePageData from './usePageData';

type Filter = {
    status: BidStatusType;
};

const usePreviousAuctionsBids = ({ filterBy }: { filterBy?: Filter } = {}): IAssetAuctionBidDataV2[] => {
    const { artefact, bids } = usePageData();
    const { status } = filterBy ?? {};

    return useMemo(
        () =>
            artefact?.auction?.auctionId
                ? bids.filter((bid) => {
                      const rightAuction = bid.auctionId !== artefact?.auction?.auctionId;
                      const rightStatus = status ? bid.status === status : true;

                      return rightAuction && rightStatus;
                  })
                : [],
        [artefact, bids, status],
    );
};

export default usePreviousAuctionsBids;
