import type { Pagination, Sort } from '$shared/types';
import CommonTurtlesService from '$shared/services/turtles';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import helperService from './HelperService';
import assetsService from './AssetsService';
import productionService from './ProductionService';
import turtlesIncubatorService from './TurtlesIncubatorService';
import turtleFarmingService from './TurtlesFarmingService';
import auctionService from './AuctionService';
import turtleBreedingService from './TurtlesBreedingService';
import cacheService from './CacheService';
import scanService from './ScanService';
import { getAddress } from '$shared/domain/constants';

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

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    auctionService = auctionService;

    turtleBreedingService = turtleBreedingService;

    turtleFarmingService = turtleFarmingService;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('TURTLES_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchTurtlesOnAddress = (
        address: addressId,
        filters?: Pagination & {
            on?: string[];
            unlocked?: boolean;
        },
        sort?: Sort,
    ) => {
        const { unlocked, on, size, page } = filters ?? {};
        return cacheService
            .fetchUsersTurtles(address, { on, unlocked, page, size }, sort)
            .then(({ data, pagination }) => ({
                data,
                pagination,
            }));
    };
}

const turtlesService = new BackendTurtlesService();

export default turtlesService;
