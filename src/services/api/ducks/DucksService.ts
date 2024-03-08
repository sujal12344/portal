import type { DuckConnection, IDuckDetails, WithHuntParams } from '$shared/types';
import { urlString } from '$shared/utils';
import { isAddress } from '$shared/domain/guards';
import CommonDucksService from '$shared/services/ducks';
import { WithRentalParams } from '$shared/types/hunt';
import { IPets } from '$shared/types/ducks';

import { API_URL, APP_URL, HUNT_SERVICE_HOST, IMAGES_SERVICE_URL } from '$/constants';

import helperService from '../helper';
import auctionsService from '../auctions';
import breedingService from '../breeding';
import artefactService from '../artefact';
import farmingService from '../farming';
import assetsService from '../assets';
import productionService from '../production';
import { duckHouseService, megaDuckHouseService } from '../duck-houses';
import stakedDuckService from '../staked-duck';
import metaraceService from '../metarace';
import duckHuntService from '../duck-hunt';
import rentalDucksService from '../rental-ducks';
import warsService from '../wars';
import incubatorService from '../incubator';
import scanService from '../scan';
import veggFarmingService from '../vegg-farming';

class FrontendDucksService extends CommonDucksService {
    helperService = helperService;

    farmingService = farmingService;

    veggFarmingService = veggFarmingService;

    artefactService = artefactService;

    breedingService = breedingService;

    assetsService = assetsService;

    productionService = productionService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = megaDuckHouseService;

    auctionService = auctionsService;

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

    HUNT_SERVICE_HOST = HUNT_SERVICE_HOST;

    fetchOneDuckDetails = async (nftId: string): Promise<IDuckDetails & WithHuntParams & WithRentalParams> => {
        const [duck, data, rental] = await Promise.all([
            this.getOneDuckDetails(nftId),
            this.duckHuntService.fetchStatsOnDuck(nftId),
            this.rentalDucksService.fetchOneRentalDuck(nftId),
        ]);

        return {
            ...duck,
            hunt: data.hunt,
            huntPower: data.huntPower,
            rental,
        };
    };

    fetchUserPageDucks = async (address: addressId): Promise<IDuckDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<IDuckDetails[]>(
            urlString(`${API_URL}/v1/address/${address}/ducks`, {
                withStakedOn: [
                    'none',
                    'auction',
                    'duckWars',
                    'metarace',
                    'farming',
                    'hunt',
                    'rental',
                    'rented',
                    'veggFarming',
                ],
                with: ['breedStatus', 'farmingStats', 'achievements'],
            }),
        );
        return data;
    };

    fetchUserPageDucksHuntParams = async (ducks: any): Promise<IDuckDetails[]> => this.getDucksHuntParams(ducks);

    fetchDuckHuntFreeDucks = async (address: addressId): Promise<IDuckDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<IDuckDetails[]>(
            urlString(`${API_URL}/v1/address/${address}/ducks`, {
                withStakedOn: 'none',
                with: ['breedStatus', 'achievements'],
            }),
        );

        return data;
    };

    fetchDuckHuntLockedDucks = async (address: addressId): Promise<IDuckDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<IDuckDetails[]>(
            urlString(`${API_URL}/v1/address/${address}/ducks`, {
                withStakedOn: ['hunt'],
                with: ['achievements', 'breedStatus'],
            }),
        );

        return data;
    };

    fetchPetsBonusses = async (address: addressId): Promise<any> => {
        const { data } = await this.helperService.http.get<{ data: IPets }>(`${API_URL}/hunt/v1/pets/${address}`);
        return data?.data;
    };

    fetchDuckConnections = async (assetId: duckId): Promise<DuckConnection[]> => {
        const { data: { data = [] } = {} } = await this.helperService.http.get<{ data: DuckConnection[] }>(
            `${API_URL}/v2/ducks/${assetId}/connections`,
        );

        return data;
    };
}

export default FrontendDucksService;
