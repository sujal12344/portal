import { useQuery, UseQueryResult } from 'react-query';

import auctionService from '$/services/api/auctions';
import { ICachedMarketplaceDuckV2 } from '$shared/types/marketplaces';

const useMarketplaceDucks = (): UseQueryResult<ICachedMarketplaceDuckV2[]> =>
    useQuery(
        'duck-hunt-marketplace-ducks',
        async () =>
            auctionService
                .fetchCachedMarketplace()
                .then(({ ducks }) => ducks?.filter(({ auction }) => auction.currency !== 'WAVES') ?? []),
        { cacheTime: 0 },
    );

export default useMarketplaceDucks;
