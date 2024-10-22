import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import { AuctionDetails } from '$shared/types';

import { isAssetId } from '$/utils/assets';
import auctionService from '$/services/api/auctions';

export const animalOnRentalQueryKey = (nftId: animalId): string[] => ['animal-rental', nftId];

const useFetchAnimalOnRental = (nftId: string): UseQueryResult<AuctionDetails> =>
    useQuery(animalOnRentalQueryKey(nftId), () => auctionService.fetchLastAuctionDetails(nftId), {
        enabled: isAssetId(nftId),
        staleTime: 10 * ONE_SECOND,
    });

export default useFetchAnimalOnRental;
