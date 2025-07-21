import { useQuery } from '@tanstack/react-query';

import auctionService from '$/services/api/auctions';
import { ONE_MINUTE } from '$shared/constants';

const useMarketplaceDucks = () =>
    useQuery({
        queryKey: ['duck-hunt-marketplace-ducks'],
        queryFn: async () =>
            auctionService
                .fetchCachedMarketplace()
                .then(({ ducks }) => ducks?.filter(({ auction }) => auction.currency !== 'WAVES') ?? []),
        staleTime: 2 * ONE_MINUTE,
    });

export default useMarketplaceDucks;
