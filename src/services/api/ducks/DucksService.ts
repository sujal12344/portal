/* eslint-disable @typescript-eslint/no-explicit-any */
import { isAddress } from '$shared/domain/guards';
import CommonDucksService from '$shared/services/ducks';
import type { IDuckDetails, WithHuntParams } from '$shared/types';
import { IDuckDetailsLocked, IDuckDetailsV2, IPets } from '$shared/types/ducks';
import { WithRentalParams } from '$shared/types/hunt';
import { urlString } from '$shared/utils';
import { AnimalConnection, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import { API_URL, APP_URL, IMAGES_SERVICE_URL } from '$/constants';

import artefactService from '../artefact';
import assetsService from '../assets';
import auctionsService from '../auctions';
import breedingService from '../breeding';
import { duckHouseService, megaDuckHouseService, xmasStbleService } from '../duck-houses';
import duckHuntService from '../duck-hunt';
import farmingService from '../farming';
import helperService from '../helper';
import incubatorService from '../incubator';
import productionService from '../production';
import rentalDucksService from '../rental-ducks';
import scanService from '../scan';
import veggFarmingService from '../vegg-farming';
import warsService from '../mantle';
import { AxiosError } from 'axios';

class FrontendDucksService extends CommonDucksService {
    helperService = helperService;

    veggFarmingService = veggFarmingService;

    farmingService = farmingService;

    artefactService = artefactService;

    breedingService = breedingService;

    assetsService = assetsService;

    productionService = productionService;

    duckHouseService = duckHouseService;

    megaDuckHouseService = megaDuckHouseService;

    xmasStbleService = xmasStbleService;

    auctionService = auctionsService;

    duckHuntService = duckHuntService;

    rentalDucksService = rentalDucksService;

    warsService = warsService;

    incubatorService = incubatorService;

    scanService = scanService;

    APP_URL = APP_URL;

    API_URL = API_URL;

    IMAGES_SERVICE_URL = IMAGES_SERVICE_URL;

    /** @deprecated */
    fetchOneDuckHuntDetails = async (nftId: string): Promise<WithHuntParams> => {
        const data = await this.duckHuntService.fetchStatsOnDuck(nftId);
        return {
            hunt: data.hunt,
            huntPower: data.huntPower,
        };
    };

    fetchOneDuckHuntDetailsV2 = async (nftId: string): Promise<WithHuntParams> => {
        const data = await this.duckHuntService.fetchStatsOnDuckV2(nftId);
        return {
            hunt: data.hunt,
            huntPower: data.huntPower,
        };
    };

    /** @deprecated */
    fetchOneDuckDetailsWithoutExtra = async (nftId: string): Promise<IDuckDetails> => {
        const [duck] = await Promise.all([this.getOneDuckDetails(nftId)]);

        return {
            ...duck,
        };
    };

    fetchOneDuckDetailsWithoutExtraV2 = async (nftId: string): Promise<IDuckDetailsV2> => {
        const [duck] = await Promise.all([this.getOneDuckDetailsV2(nftId)]);

        return {
            ...duck,
        };
    };

    //** @deprecated */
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

    fetchOneDuckDetailsV2 = async (nftId: string): Promise<IDuckDetailsLocked & WithHuntParams & WithRentalParams> => {
        const [duck, data, rental] = await Promise.all([
            this.getOneDuckDetailsV2(nftId, true),
            this.duckHuntService.fetchStatsOnDuckV2(nftId),
            this.rentalDucksService.fetchOneRentalDuck(nftId),
        ]);

        return {
            ...duck,
            hunt: data.hunt,
            huntPower: data.huntPower,
            rental,
        };
    };

    fetchOneAnimalDetailsV2 = async (nftId: string) => this.fetchOneDuckDetailsV2(nftId);

    fetchFreeDucksBreeding = async (address: addressId, generation?: string): Promise<IDuckDetailsV2[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<any>(urlString(`${API_URL}/v2/addresses/${address}/ducks`), {
            params: {
                size: 200_000,
                details: true, // needed because estimated farming power.
                generation,
                canBreed: true,
            },
        });

        const { data: result } = data;

        return result.data;
    };

    fetchFreeDucks = async (address: addressId, details = false): Promise<IDuckDetailsV2[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<any>(urlString(`${API_URL}/v2/addresses/${address}/ducks`), {
            params: {
                size: 200_000,
                details,
            },
        });
        const { data: result } = data;
        return result.data;
    };

    fetchUserDuckOnFarming = async (address: addressId): Promise<IDuckDetailsV2[]> => {
        if (!isAddress(address)) {
            return [];
        }

        const { data } = await this.helperService.http.get<any>(
            urlString(`${API_URL}/v2/addresses/${address}/ducks/locked`),
            {
                params: {
                    size: 200_000,
                    withStakedOn: ['farming'],
                },
            },
        );
        const { data: result } = data;
        return result.data;
    };

    fetchUserPageDucksV2 = async (address: addressId, unlocked = false): Promise<IDuckDetailsLocked[]> => {
        if (!isAddress(address)) {
            return [];
        }
        try {
            const { data } = await this.helperService.http.get<any>(
                urlString(`${API_URL}/v2/addresses/${address}/ducks/locked`),
                {
                    params: { size: 200_000, unlocked },
                },
            );
            const { data: result } = data;
            const allDucksFromUser: IDuckDetailsLocked[] = result.data.map((duck: IDuckDetailsV2) => ({
                ...duck,
                onFarming: duck.locks.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.farming,
                ),
                onFarmingVegg: duck.locks.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.veggFarming,
                ),
                onSale: duck.locks.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.auction,
                ),
                inRental: duck.locks.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.rental,
                ),
                inWars: duck.locks.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.wars,
                ),
                inHunt: duck.locks.some(
                    (lock: { assetId: string; dApp: string }) => lock.dApp === this.DAPPS_CONTRACTS.hunt,
                ),
            }));

            return allDucksFromUser;
        } catch (error: unknown) {
            if (error instanceof AxiosError) {
                throw new Error(`[ERROR][FETCH USER PAGE DUCKS]: ${error.message}`);
            } else {
                console.error(error);
                throw new Error('[ERROR][FETCH USER PAGE DUCKS]: unknown error');
            }
        }
    };

    fetchUserPageDucksHuntParams = async (ducks: any): Promise<IDuckDetails[]> => this.getDucksHuntParams(ducks);

    fetchDuckHuntLockedDucks = async (address: addressId): Promise<IDuckDetails[]> => {
        if (!isAddress(address)) {
            return [];
        }
        const { data } = await this.helperService.http.get<IDuckDetails[]>(
            urlString(`${API_URL}/v1/address/${address}/ducks`, {
                withStakedOn: ['hunt', 'onXmasStable'],
                with: ['achievements', 'breedStatus'],
            }),
        );
        return data;
    };

    fetchPetsBonusses = async (address: addressId): Promise<any> => {
        const { data } = await this.helperService.http.get<{ data: IPets }>(`${API_URL}/hunt/v1/pets/${address}`);
        return data?.data;
    };

    fetchAnimalConnections = async (assetId: animalId): Promise<AnimalConnection[]> => {
        const { data: { data = [] } = {} } = await this.helperService.http.get<{ data: AnimalConnection[] }>(
            `${API_URL}/v2/ducks/${assetId}/connections`,
        );

        return data;
    };

    getAnimalParametersFromGenotype = (
        name: string,
        { assetId, cacheTs }: { assetId?: string; cacheTs?: number } = {},
    ): IAnimalsParamsFromGenotype => {
        const duckParameters = this.getDuckParametersFromGenotype(name, { cacheTs, assetId });

        const { duckDetails, ...rest } = duckParameters;

        return {
            ...rest,
            animalDetails: duckDetails,
        };
    };

    getOneAnimalDetailsV2 = async (nftId: string, details?: boolean): Promise<IDuckDetailsLocked> => {
        return this.getOneDuckDetailsV2(nftId, details);
    };

    getOneAnimal = async (addressId: string, hatchTxId: string) => {
        return this.getOneDuck(addressId, hatchTxId);
    };
}

export default FrontendDucksService;
