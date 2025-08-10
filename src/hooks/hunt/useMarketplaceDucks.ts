import { useQuery } from '@tanstack/react-query';

import auctionService from '$/services/api/auctions';

const useMarketplaceDucks = () =>
    useQuery({
        queryKey: ['duck-hunt-marketplace-ducks'],
        queryFn: async () => {
            const { ducks } = await auctionService.fetchCachedMarketplace();
            return ducks?.filter(({ auction }) => auction.currency !== 'WAVES') ?? [];
        },
        gcTime: 0,
    });

export default useMarketplaceDucks;
