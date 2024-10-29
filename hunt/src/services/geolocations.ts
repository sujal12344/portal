import { LocationTypesEnum, WithLastUpdated, type TLocation } from '../config/types';
import { move } from '../domain/locations';
import { getRandomInteger, randomFromSeed } from '../utils';
import blockchainService from './blockchain';

class GeolocationsServices {
    async getNextLocation(
        currentLocation: TLocation,
        seed: string,
        options?: { radius: number; minimalDistance: number },
    ): Promise<TLocation & WithLastUpdated> {
        const blockHeader = await blockchainService.getEntropyBlockHeader();
        const { radius = 1000, minimalDistance = 70 } = options ?? {};

        const angleRandomSeed = getRandomInteger(seed, blockHeader, 2);
        const distanceRandomSeed = getRandomInteger(seed, blockHeader, 1);

        const angle = randomFromSeed({
            seed: angleRandomSeed,
            min: 0,
            max: 360,
        });
        const distance = randomFromSeed({
            seed: distanceRandomSeed,
            min: minimalDistance,
            max: Math.max(radius, minimalDistance),
        });

        return {
            type: LocationTypesEnum.Point,
            coordinates: move(currentLocation.coordinates, distance, angle),
            lastUpdated: new Date(),
        };
    }
}

const geolocationsServices = new GeolocationsServices();

export default geolocationsServices;
