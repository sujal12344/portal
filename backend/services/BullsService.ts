import { getAddress } from '$shared/domain/constants';
import CommonBullsService from '$shared/services/bulls';
import { Pagination, Sort } from '$shared/types';
import { Animal, EnrichedAnimal, UserAnimalsFilters } from '$shared/types/cache-api';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import bullsBreedingService from './BullsBreedingService';
import bullsFarmingService from './BullsFarmingService';
import BullsIncubatorService from './BullsIncubatorService';
import helperService from './HelperService';
import productionService from './ProductionService';
import scanService from './ScanService';

class BackendBullsService extends CommonBullsService {
    breedingService = bullsBreedingService;

    farmingService = bullsFarmingService;

    incubatorService = BullsIncubatorService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('BULLS_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchBullsOnAddress = async (
        address: addressId,
        filters?: Pagination & UserAnimalsFilters,
        sort?: Sort,
    ): Promise<{ data: EnrichedAnimal[] | Animal[]; pagination: Pagination }> => {
        const { on, unlocked, rentedByMe, page, size, generation, canBreed } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersBulls(
            address,
            { on, unlocked, rentedByMe, page, size, generation, canBreed },
            sort,
        );

        if (!rentedByMe) {
            const eggPrdInfo = await this.farmingService.addFarmingProductionAlternate(data);
            return {
                data: eggPrdInfo as EnrichedAnimal[],
                pagination,
            };
        }

        return {
            data,
            pagination,
        };
    };

    fetchBullsOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchBullsOnSale({ page, size });
        const eggPrdInfo = await this.farmingService.addFarmingProductionAlternate(data);
        return eggPrdInfo;
    };
}

const bullsService = new BackendBullsService();

export default bullsService;
