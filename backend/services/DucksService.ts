import type { Pagination, Sort } from '$shared/types';
import CommonDucksService from '$shared/services/ducks';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '../constants';
import helperService from './HelperService';
import breedingService from './BreedingService';
import farmingService from './FarmingService';
import legacyFarmingService from './LegacyFarmingService';
import artefactService from './ArtefactService';
import assetsService from './AssetsService';
import auctionService from './AuctionService';
import {
    megaDuckHouseService,
    duckHouseService,
    legacyDuckHouseService,
    legacyMegaDuckHouseService,
    xmasStbleService,
} from './DuckHouseService';
import productionService from './ProductionService';
import stakedDuckService from './StakedDuckService';
import veggFarmingService from './VeggFarmingService';
import metaraceService from './MetaraceService';
import duckHuntService from './DuckHuntService';
import warsService from './WarsService';
import incubatorService from './IncubatorService';
import scanService from './ScanService';
import cacheService from './CacheService';
import rentalDucksService from './RentalDucksService';
import { Duck, EnrichedDuck } from '$shared/types/cache-api';

class BackendDucksService extends CommonDucksService {
    helperService = helperService;

    breedingService = breedingService;

    farmingService = farmingService;

    legacyFarmingService = legacyFarmingService;

    veggFarmingService = veggFarmingService;

    artefactService = artefactService;

    assetsService = assetsService;

    auctionService = auctionService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = megaDuckHouseService;

    legacyDuckHouseService = legacyDuckHouseService;

    legacyMegaDuckHouseService = legacyMegaDuckHouseService;

    xmasStbleService = xmasStbleService;

    productionService = productionService;

    stakedDuckService = stakedDuckService;

    metaraceService = metaraceService;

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
        },
        sort?: Sort,
    ): Promise<{ data: EnrichedDuck[] | Duck[]; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersDucks(
            address,
            { on, unlocked, rentedByMe, page, size },
            sort,
        );
        return {
            data: rentedByMe ? data : filters.details ? await this.productionService.addEggProduction(data) : data,
            pagination,
        };
    };
}

const ducksService = new BackendDucksService();

export default ducksService;
