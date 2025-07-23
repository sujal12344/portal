import apiService from '../ApiService';
import { configService } from '../config/ConfigService';
import type { MarketplaceDuck } from '../types';
import gameParamsService from './game-params';

const AUCTION_DAPP_ADDRESS = configService.getValue('AUCTION_DAPP_ADDRESS');

class MarketplaceService {
    async getDucks(): Promise<MarketplaceDuck[]> {
        const ducks: MarketplaceDuck[] = [];
        const [cache, duckProps] = await Promise.all([
            apiService.getCachedMarketplace(),
            apiService.getDuckProps({ lockedOn: AUCTION_DAPP_ADDRESS }),
        ]);

        for (const duck of cache.ducks) {
            if (!duckProps[duck.assetId] || !duck.auction.eggSell) {
                continue;
            }

            const params = {
                assetId: duck.assetId,
                name: duck.name,
                issueTimestamp: duck.issueTimestamp,
                canBreed: duckProps[duck.assetId]?.canBreed,
                huntPower: duckProps[duck.assetId]?.rarity,
                createdAt: duck.issueTimestamp,
            };

            const [totalCapacity, dailyCapacity] = await Promise.all([
                gameParamsService.getDuckTotalCapacity(params),
                gameParamsService.getDuckDailyLimit(params),
            ]);

            ducks.push({
                ...duck,
                huntTotalCapacity: totalCapacity,
                huntDailyCapacity: dailyCapacity,
                huntPower: params.huntPower,
                productivity: duckProps[duck.assetId]?.productivity,
            });
        }

        return ducks;
    }
}

export default new MarketplaceService();
