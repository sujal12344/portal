import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import { AuctionDetails } from '$shared/types';

import auctionService from '$/services/api/auctions';
import { isAssetId } from '$/utils/assets';

export const animalOnRentalQueryKey = (nftId: animalId): string[] => ['animal-rental', nftId];

const useFetchAnimalOnRental = (nftId: string): UseQueryResult<AuctionDetails> =>
    useQuery(animalOnRentalQueryKey(nftId), async () => auctionService.fetchLastAuctionDetails(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });

export default useFetchAnimalOnRental;
