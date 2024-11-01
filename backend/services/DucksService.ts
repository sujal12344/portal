import CommonDucksService from '$shared/services/ducks';
import type { Pagination, Sort } from '$shared/types';

import { Duck, EnrichedDuck, veggEnrichedDuck } from '$shared/types/cache-api';
import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import artefactService from './ArtefactService';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import breedingService from './BreedingService';
import cacheService from './CacheService';
import { duckHouseService, megaDuckHouseService, xmasStbleService } from './DuckHouseService';
import duckHuntService from './DuckHuntService';
import farmingService from './FarmingService';
import helperService from './HelperService';
import incubatorService from './IncubatorService';
import productionService from './ProductionService';
import rentalDucksService from './RentalDucksService';
import scanService from './ScanService';
import stakedDuckService from './StakedDuckService';
import veggFarmingService from './VeggFarmingService';
import warsService from './WarsService';

class BackendDucksService extends CommonDucksService {
    helperService = helperService;

    breedingService = breedingService;

    farmingService = farmingService;

    veggFarmingService = veggFarmingService;

    artefactService = artefactService;

    assetsService = assetsService;

    auctionService = auctionService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = megaDuckHouseService;

    xmasStbleService = xmasStbleService;

    productionService = productionService;

    stakedDuckService = stakedDuckService;

    duckHuntService = duckHuntService;

    rentalDucksService = rentalDucksService;

    warsService = warsService;

    incubatorService = incubatorService;

    scanService = scanService;

    APP_URL = APP_URL;

    API_URL = API_URL;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    fetchDucksOnAddress = async (
        address: addressId,
        filters?: Pagination & {
            on?: string[];
            unlocked?: boolean;
            rentedByMe?: boolean;
            details?: boolean;
            newurl?: boolean;
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedDuck[] | Duck[] | veggEnrichedDuck[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page, newurl } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersDucks(
            address,
            { on, unlocked, rentedByMe, page, size },
            sort,
        );

        if (filters.details && !rentedByMe) {
            const eggPrdInfo = newurl
                ? await this.productionService.addEggProductionAlternate(data)
                : await this.productionService.addEggProduction(data);

            const allInfo = newurl
                ? await this.productionService.addVEggProductionAlternate(eggPrdInfo as EnrichedDuck[])
                : await this.productionService.addVEggProduction(eggPrdInfo as EnrichedDuck[]);
            return {
                data: allInfo,
                pagination,
            };
        }

        return {
            data,
            pagination,
        };
    };

    fetchDucksOnSale = async (filters?: Pagination) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchDucksOnSale({ page, size });
        const eggPrdInfo = await this.productionService.addEggProductionAlternate(data);
        return eggPrdInfo;
    };
}

const ducksService = new BackendDucksService();

export default ducksService;
