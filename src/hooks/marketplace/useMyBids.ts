import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { ONE_MINUTE } from '$shared/constants';
import type {
    AssetDetails,
    WithAchievements,
    WithAuctionDetails,
    WithFertility,
    WithRarityParams,
} from '$shared/types';
import { chunkUpBy } from '$shared/utils';

import assetsService from '$/services/api/assets';
import auctionService from '$/services/api/auctions';
import breedingService from '$/services/api/breeding';
import ducksService from '$/services/api/ducks';
import productionService from '$/services/api/production';
import { authSelector } from '$/store/selectors';

export const myBidsQueryKey = (address: addressId): string[] => ['my-bids', address];

const useMyBids = (): UseQueryResult<
    Array<AssetDetails & WithFertility & WithRarityParams & WithAchievements & WithAuctionDetails>
> => {
    const { address } = useSelector(authSelector);

    return useQuery(
        myBidsQueryKey(address),
        async () => {
            const assetIds = await auctionService.fetchActiveBidAssetsOnAddress(address);
            const assets = await assetsService.fetchAssetsDetails(assetIds);

            const batches = chunkUpBy(100, assets);

            return Promise.all(
                batches.map(async (batch) => {
                    const batchAssets = await auctionService.fetchMarketplaceNftDetails(batch);
                    const assetsWithRarities = await productionService.addRarity(batchAssets);
                    const assetsWithRaritiesAndAchievements = await ducksService.addAchievements(assetsWithRarities);

                    return breedingService.addCanBreed(assetsWithRaritiesAndAchievements);
                }),
            ).then((results) => results.flat());
        },
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useMyBids;
