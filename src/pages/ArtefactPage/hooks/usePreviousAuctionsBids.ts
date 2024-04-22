import { useMemo } from 'react';

import type { BidStatusType, IAuctionBidForAsset } from '$shared/types';

import usePageData from './usePageData';

type Filter = {
    status: BidStatusType;
};

const usePreviousAuctionsBids = ({ filterBy }: { filterBy?: Filter } = {}): IAuctionBidForAsset[] => {
    const { artefact, bids } = usePageData();
    const { status } = filterBy ?? {};

    return useMemo(
        () =>
            artefact?.auctionId
                ? bids.filter((bid) => {
                      const rightAuction = bid.auctionId !== artefact?.auctionId;
                      const rightStatus = status ? bid.status === status : true;

                      return rightAuction && rightStatus;
                  })
                : [],
        [artefact, bids, status],
    );
};

export default usePreviousAuctionsBids;
