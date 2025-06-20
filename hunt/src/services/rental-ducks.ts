import apiService from '../ApiService';
import { configService } from '../config/ConfigService';
import { ApiDuckV2 } from '../config/types';
import { RentalDucks } from '../database/models/rental-ducks';
import ducksEndpointServices from '../endpoint-services/DucksEndpointServices';
import rentalDucksRepository from '../repository/rental-ducks';
import { DuckHuntParams } from '../types';

const RENT_DAPP_ADDRESS = configService.getValue('RENT_DAPP_ADDRESS');

class RentalDucksServices {
    getRentalDuck(duckId): Promise<RentalDucks> {
        return rentalDucksRepository.getRentalDuck(duckId);
    }

    getAllRentalDucks(): Promise<RentalDucks[]> {
        return rentalDucksRepository.getAllRentalDucks();
    }

    async getDuckHuntProperties(
        duckIds: string[],
    ): Promise<Array<ApiDuckV2 & Partial<DuckHuntParams> & { duckId: string }>> {
        const ducksOnRent = await apiService.getDucksOnAddressV2(RENT_DAPP_ADDRESS);

        const ducksWithHuntParams = ducksOnRent
            .filter((duck) => duckIds.includes(duck.assetId))
            .map(async (duck) => {
                const huntParams = await ducksEndpointServices.injectHuntParams(duck);
                return {
                    duckId: duck.assetId,
                    ...duck,
                    ...huntParams.hunt,
                };
            });

        return Promise.all(ducksWithHuntParams);
    }

    async saveDuckHuntProperties(ducks: Partial<RentalDucks>[]) {
        return rentalDucksRepository.saveDuckHuntProperties(ducks);
    }
}

const rentalDucksServices = new RentalDucksServices();

export default rentalDucksServices;
