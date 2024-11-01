import { getAddress } from '$shared/domain/constants';
import CommonCaninesService from '$shared/services/canines';
import { Pagination, Sort } from '$shared/types';
import { Canine, EnrichedCanine } from '$shared/types/cache-api';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import canineBreedingService from './CanineBreedingService';
import caninesFarmingService from './CaninesFarmingService';
import CaninesIncubatorService from './CaninesIncubatorService';
import helperService from './HelperService';
import productionService from './ProductionService';
import scanService from './ScanService';

class BackendCaninesService extends CommonCaninesService {
    breedingService = canineBreedingService;

    farmingService = caninesFarmingService;

    incubatorService = CaninesIncubatorService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('CANINES_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchCaninesOnAddress = async (
        address: addressId,
        filters?: Pagination & {
            on?: string[];
            unlocked?: boolean;
            rentedByMe?: boolean;
            details?: boolean;
            newurl?: boolean;
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedCanine[] | Canine[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page, newurl } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersCanines(
            address,
            { on, unlocked, rentedByMe, page, size },
            sort,
        );

        if (!rentedByMe) {
            const eggPrdInfo = newurl
                ? await this.farmingService.addFarmingProductionAlternate(data)
                : await this.farmingService.addFarmingProduction(data);
            return {
                data: eggPrdInfo as EnrichedCanine[],
                pagination,
            };
        }

        return {
            data,
            pagination,
        };
    };

    fetchCaninesOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchCaninesOnSale({ page, size });
        const eggPrdInfo = await this.farmingService.addFarmingProduction(data);
        return eggPrdInfo;
    };
}

const caninesService = new BackendCaninesService();

export default caninesService;
