import CommonCaninesService from '$shared/services/canines';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import auctionService from './AuctionService';
import canineBreedingService from './CanineBreedingService';
import CaninesIncubatorService from './CaninesIncubatorService';
import scanService from './ScanService';
import productionService from './ProductionService';
import assetsService from './AssetsService';
import helperService from './HelperService';
import caninesFarmingService from './CaninesFarmingService';
import { Pagination, Sort } from '$shared/types';
import { Canine, EnrichedCanine } from '$shared/types/cache-api';
import cacheService from './CacheService';
import { getAddress } from '$shared/domain/constants';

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
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedCanine[] | Canine[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersCanines(
            address,
            { on, unlocked, rentedByMe, page, size },
            sort,
        );

        if (!rentedByMe) {
            const eggPrdInfo = await this.farmingService.addFarmingProduction(data);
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
}

const caninesService = new BackendCaninesService();

export default caninesService;
