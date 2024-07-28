import type { FilterQuery } from 'mongoose';

import type { IGoldenEgg } from '../config/types';
import goldenEggRepository from '../repository/golden-eggs';
import userLocationsRepository from '../repository/user-locations';
import ducksStorage from '../local-storages/ducks';
import { filterLast24h } from '../utils';

class GoldenEggsServices {
    async getUserEggsFromExistingDucks(
        userAddress: string,
        filters: FilterQuery<IGoldenEgg> = {},
    ): Promise<IGoldenEgg[]> {
        const ducksInHunt = ducksStorage.getAll();
        const userLocation = await userLocationsRepository.getUserLastLocation(userAddress);
        const coordinate = userLocation.location.coordinates;
        const limit = userLocation.quantityOfEggs || 250;

        return goldenEggRepository.getUserEggs(coordinate, limit, {
            $and: [
                filters,
                { createdByDuckId: { $in: ducksInHunt.map(({ assetId }) => assetId) } },
                {
                    createdByUserAddress: userAddress,
                },
            ],
        });
    }

    async getOtherUserEggsFromExistingDucks(
        userAddress: string,
        details: {
            limit: number;
            maxDistance: number;
            filters?: FilterQuery<IGoldenEgg>;
        },
    ): Promise<IGoldenEgg[]> {
        const { filters = {}, maxDistance, limit } = details;
        const ducksInHunt = ducksStorage.getAll();
        const userLocation = await userLocationsRepository.getUserLastLocation(userAddress);

        return goldenEggRepository.getOtherPlayerEggs(
            userAddress,
            userLocation.location,
            { $and: [filters, { createdByDuckId: { $in: ducksInHunt.map(({ assetId }) => assetId) } }] },
            maxDistance,
            limit,
        );
    }

    async getUserOpenedEggsCount(address: string, deviceId?: string): Promise<{ total: number; lastDay: number }> {
        const ducksInHunt = ducksStorage.getAll();
        const goldenEggs = await goldenEggRepository.getOpenedByUser({
            address,
            deviceId,
            filters: { createdByDuckId: { $in: ducksInHunt.map(({ assetId }) => assetId) } },
        });

        return {
            total: goldenEggs.length,
            lastDay: filterLast24h(goldenEggs, 'openedAt').length,
        };
    }

    async getEggsForUser(
        userAddress: string,
        details: {
            limit: number;
            maxDistance: number;
            filters?: FilterQuery<IGoldenEgg>;
        },
    ): Promise<{ userEggs: IGoldenEgg[]; otherPlayerEggs: IGoldenEgg[] }> {
        const [userEggs, otherPlayerEggs] = await Promise.all([
            this.getUserEggsFromExistingDucks(userAddress, details.filters),
            this.getOtherUserEggsFromExistingDucks(userAddress, details),
        ]);

        return {
            userEggs,
            otherPlayerEggs,
        };
    }
}

const goldenEggsServices = new GoldenEggsServices();

export default goldenEggsServices;
