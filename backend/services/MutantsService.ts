import { getAddress } from '$shared/domain/constants';
import CommonMutantsService from '$shared/services/mutants/CommonMutantsService';
import { Pagination, Sort } from '$shared/types';
import { EnrichedMutant, Mutant } from '$shared/types/cache-api';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import cacheService from './CacheService';
import helperService from './HelperService';
import mutantsBreedingService from './MutantsBreedingService';
import mutantsFarmingService from './MutantsFarmingService';
import productionService from './ProductionService';
import scanService from './ScanService';

class BackendMutantsService extends CommonMutantsService {
    mutantsBreedingService = mutantsBreedingService;

    mutantsFarmingService = mutantsFarmingService;

    helperService = helperService;

    assetsService = assetsService;

    productionService = productionService;

    auctionService = auctionService;

    scanService = scanService;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    APP_URL = APP_URL;

    API_URL = API_URL;

    DAPPS_CONTRACTS = {
        farming: getAddress('MUTANTS_FARMING_DAPP'),
        auction: getAddress('AUCTION_DAPP'),
        rental: getAddress('RENT_DAPP_ADDRESS'),
    };

    fetchMutantsOnAddress = async (
        address: addressId,
        filters?: Pagination & {
            on?: string[];
            unlocked?: boolean;
            rentedByMe?: boolean;
            details?: boolean;
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedMutant[] | Mutant[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersMutants(
            address,
            { on, unlocked, rentedByMe, page, size },
            sort,
        );

        if (!rentedByMe) {
            const eggPrdInfo = await this.mutantsFarmingService.addFarmingProduction(data);

            return {
                data: eggPrdInfo as EnrichedMutant[],
                pagination,
            };
        }

        return {
            data,
            pagination,
        };
    };

    fetchMutantsOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchMutantsOnSale({ page, size });
        const eggPrdInfo = await this.mutantsFarmingService.addFarmingProduction(data);
        return eggPrdInfo;
    };
}

const mutantsService = new BackendMutantsService();

export default mutantsService;
