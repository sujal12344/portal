import { useQuery, UseQueryResult } from 'react-query';

import { ICachedMarketplaceDuck } from '$shared/types';

import auctionService from '$/services/api/auctions';

const useMarketplaceDucks = (): UseQueryResult<ICachedMarketplaceDuck[]> =>
    useQuery(
        'duck-hunt-marketplace-ducks',
        async () =>
            auctionService
                .fetchCachedMarketplace()
                .then(({ ducks }) => ducks?.filter(({ auction }) => auction.currency !== 'WAVES') ?? []),
        { cacheTime: 0 },
    );

export default useMarketplaceDucks;
