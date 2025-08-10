import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import auctionService from '$/services/api/auctions';
import { isAssetId } from '$/utils/assets';

export const animalOnRentalQueryKey = (nftId: animalId): string[] => ['animal-rental', nftId];

const useFetchAnimalOnRental = (nftId: string) =>
    useQuery({
        queryKey: animalOnRentalQueryKey(nftId),
        queryFn: async () => auctionService.fetchLastAuctionDetails(nftId),
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });

export default useFetchAnimalOnRental;
