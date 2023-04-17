import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import type {
    AssetDetails,
    WithFertility,
    WithRarityParams,
    WithAchievements,
    WithAuctionDetails,
} from '$shared/types';
import { ONE_MINUTE } from '$shared/constants';
import { chunkUpBy } from '$shared/utils';

import { authSelector } from '$/store/selectors';
import ducksService from '$/services/api/ducks';
import auctionService from '$/services/api/auctions';
import assetsService from '$/services/api/assets';
import productionService from '$/services/api/production';
import breedingService from '$/services/api/breeding';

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
