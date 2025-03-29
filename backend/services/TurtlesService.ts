import CommonTurtlesService from '$shared/services/turtles';
import type { Pagination, Sort } from '$shared/types';

import { getAddress } from '$shared/domain/constants';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import helperService from './HelperService';
import productionService from './ProductionService';
import scanService from './ScanService';
import turtleBreedingService from './TurtlesBreedingService';
import turtleFarmingService from './TurtlesFarmingService';
import turtlesIncubatorService from './TurtlesIncubatorService';
import { UserAnimalsFilters } from '$shared/types/cache-api';

class BackendTurtlesService extends CommonTurtlesService {
    breedingService = turtleBreedingService;

    farmingService = turtleFarmingService;

    incubatorService = turtlesIncubatorService;

    scanService = scanService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    turtlesIncubatorService = turtlesIncubatorService;

    APP_URL = APP_URL;

    API_URL = API_URL;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    auctionService = auctionService;

    turtleBreedingService = turtleBreedingService;

    turtleFarmingService = turtleFarmingService;

    DAPPS_CONTRACTS = {
        farming: getAddress('TURTLES_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchTurtlesOnAddress = (address: addressId, filters?: Pagination & UserAnimalsFilters, sort?: Sort) => {
        const { unlocked, on, size, page, canBreed, generation } = filters ?? {};
        return cacheService
            .fetchUsersTurtles(address, { on, unlocked, page, size, canBreed, generation }, sort)
            .then(({ data, pagination }) => ({
                data,
                pagination,
            }));
    };

    fetchTurtlesOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchTurtlesOnSale({ page, size });
        return data;
    };
}

const turtlesService = new BackendTurtlesService();

export default turtlesService;
