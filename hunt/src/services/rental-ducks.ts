import apiService from '../ApiService';
import { RentalDucks } from '../database/models/rental-ducks';
import ducksEndpointServices from '../endpoint-services/DucksEndpointServices';
import rentalDucksRepository from '../repository/rental-ducks';

class RentalDucksServices {
    getRentalDuck(duckId): Promise<RentalDucks> {
        return rentalDucksRepository.getRentalDuck(duckId);
    }

    getAllRentalDucks(): Promise<RentalDucks[]> {
        return rentalDucksRepository.getAllRentalDucks();
    }

    async getOneDuckHuntProperties(duckId: string): Promise<Partial<RentalDucks>> {
        const duck = await apiService.getOneDuckDetails(duckId);
        const duckWithHuntParams = await ducksEndpointServices.injectHuntParams(duck);

        return {
            duckId,
            ...duck,
            ...duckWithHuntParams.hunt,
        };
    }

    async getDuckHuntProperties(duckIds: string[]): Promise<Partial<RentalDucks>[]> {
        return Promise.all(duckIds.map(this.getOneDuckHuntProperties));
    }

    async saveDuckHuntProperties(ducks: Partial<RentalDucks>[]) {
        return rentalDucksRepository.saveDuckHuntProperties(ducks);
    }
}

const rentalDucksServices = new RentalDucksServices();

export default rentalDucksServices;
