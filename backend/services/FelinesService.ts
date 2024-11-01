import { getAddress } from '$shared/domain/constants';
import CommonFelinesService from '$shared/services/felines/CommonFelinesService';
import { Pagination, Sort } from '$shared/types';
import { EnrichedFeline, Feline } from '$shared/types/cache-api';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import felineBreedingService from './FelineBreedingService';
import felinesFarmingService from './FelinesFarmingService';
import FelinesIncubatorService from './FelinesIncubatorService';
import helperService from './HelperService';
import productionService from './ProductionService';
import scanService from './ScanService';

class BackendFelinesService extends CommonFelinesService {
    breedingService = felineBreedingService;

    farmingService = felinesFarmingService;

    incubatorService = FelinesIncubatorService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('FELINES_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchFelinesOnAddress = async (
        address: addressId,
        filters?: Pagination & {
            on?: string[];
            unlocked?: boolean;
            rentedByMe?: boolean;
            details?: boolean;
            newurl?: boolean;
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedFeline[] | Feline[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page, newurl } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersFelines(
            address,
            { on, unlocked, rentedByMe, page, size },
            sort,
        );

        if (!rentedByMe) {
            const eggPrdInfo = newurl
                ? await this.farmingService.addFarmingProductionAlternate(data)
                : await this.farmingService.addFarmingProduction(data);
            return {
                data: eggPrdInfo as EnrichedFeline[],
                pagination,
            };
        }

        return {
            data,
            pagination,
        };
    };

    fetchFelinesOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchFelinesOnSale({ page, size });
        const eggPrdInfo = await this.farmingService.addFarmingProduction(data);
        return eggPrdInfo;
    };
}

const felinesService = new BackendFelinesService();

export default felinesService;
