import { getAddress } from '$shared/domain/constants';
import CommonEaglesService from '$shared/services/eagles';
import { Pagination, Sort } from '$shared/types';
import { Animal, EnrichedAnimal } from '$shared/types/cache-api';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import eagleBreedingService from './EaglesBreedingService';
import eaglesFarmingService from './EaglesFarmingService';
import EaglesIncubatorService from './EaglesIncubatorService';
import helperService from './HelperService';
import productionService from './ProductionService';
import scanService from './ScanService';

class BackendEaglesService extends CommonEaglesService {
    breedingService = eagleBreedingService;

    farmingService = eaglesFarmingService;

    incubatorService = EaglesIncubatorService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('EAGLES_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchEaglesOnAddress = async (
        address: addressId,
        filters?: Pagination & {
            on?: string[];
            unlocked?: boolean;
            rentedByMe?: boolean;
            details?: boolean;
            newurl?: boolean;
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedAnimal[] | Animal[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page, newurl } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersEagles(
            address,
            { on, unlocked, rentedByMe, page, size },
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

    fetchEaglesOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchEaglesOnSale({ page, size });
        const eggPrdInfo = await this.farmingService.addFarmingProductionAlternate(data);
        return eggPrdInfo;
    };
}

const eaglesService = new BackendEaglesService();

export default eaglesService;
