import CommonDucksService from '$shared/services/ducks';
import type { AssetDetails, Pagination, Sort, WithHuntParams } from '$shared/types';

import { Duck, EnrichedDuck, UserAnimalsFilters, veggEnrichedDuck } from '$shared/types/cache-api';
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
import veggFarmingService from './VeggFarmingService';

type HuntDuck = Duck & WithHuntParams;
type Enriched = EnrichedDuck & veggEnrichedDuck;
type EnrichedWithHunt = Enriched & WithHuntParams;

type DuckData = Duck[] | HuntDuck[] | Enriched[] | EnrichedWithHunt[];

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

    duckHuntService = duckHuntService;

    rentalDucksService = rentalDucksService;

    incubatorService = incubatorService;

    scanService = scanService;

    APP_URL = APP_URL;

    API_URL = API_URL;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    fetchDucksOnAddress = async (
        address: addressId,
        filters?: Pagination & UserAnimalsFilters & { details?: boolean; huntDetails?: boolean },
        sort?: Sort,
    ): Promise<{ data: DuckData; pagination: Pagination }> => {
        const { unlocked, on, rentedByMe, size, page, canBreed, generation } = filters ?? {};
        const { data, pagination } = await cacheService.fetchUsersDucks(
            address,
            { on, unlocked, rentedByMe, page, size, canBreed, generation },
            sort,
        );

        let ducksData = data;

        if (filters?.huntDetails) {
            const ducksWithHuntParams = await Promise.all(
                data.map(async (duck) => {
                    const huntData = await this.helperService.http.get<AssetDetails & WithHuntParams>(
                        `${API_URL}/hunt/v2/ducks/${duck.assetId}`,
                    );
                    const huntStats = huntData.data;

                    return {
                        ...duck,
                        hunt: huntStats.hunt,
                        huntPower: huntStats.huntPower,
                    };
                }),
            );

            ducksData = ducksWithHuntParams;
        }

        if (filters?.details && !rentedByMe) {
            const enriched = await this.productionService.addEggProductionAlternate(ducksData);
            const fullyEnriched = await this.productionService.addVEggProductionAlternate(
                enriched as Array<Enriched | EnrichedWithHunt>,
            );

            return {
                data: fullyEnriched,
                pagination,
            };
        }

        return {
            data: ducksData,
            pagination,
        };
    };

    fetchDucksOnSale = async (filters?: Pagination, assetIds?: string[]) => {
        const { page, size } = filters;
        const { data } = await cacheService.fetchDucksOnSale({ page, size }, assetIds);
        const eggPrdInfo = await this.productionService.addEggProductionAlternate(data);

        const ducksOnSale = await Promise.all(
            eggPrdInfo.map(async (duck) => {
                const huntData = await this.helperService.http.get<AssetDetails & WithHuntParams>(
                    `${API_URL}/hunt/v2/ducks/${duck.assetId}`,
                );
                const huntStats = huntData.data;

                return {
                    ...duck,
                    hunt: huntStats.hunt,
                    huntPower: huntStats.huntPower,
                };
            }),
        );

        return ducksOnSale;
    };
}

const ducksService = new BackendDucksService();

export default ducksService;
