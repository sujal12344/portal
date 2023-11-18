import { useMemo } from 'react';

import type { IAuctionBidForAsset, BidStatusType } from '$shared/types';

import usePageData from './usePageData';

type Filter = {
    status: BidStatusType;
};

const usePreviousAuctionsBids = ({ filterBy }: { filterBy?: Filter } = {}): IAuctionBidForAsset[] => {
    const { pete, bids } = usePageData();
    const { status } = filterBy ?? {};

    return useMemo(
        () =>
            pete?.auctionId
                ? bids.filter((bid) => {
                      const rightAuction = bid.auctionId !== pete?.auctionId;
                      const rightStatus = status ? bid.status === status : true;

                      return rightAuction && rightStatus;
                  })
                : [],
        [pete, bids, status],
    );
};

export default usePreviousAuctionsBids;
