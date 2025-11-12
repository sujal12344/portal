import appConfigService from '../AppConfigService';
import boosterService, { GingerbreadDucksRadius } from '../BoostersService';
import userService from '../UserService';
import type { IDuck, TLocation, WithLastUpdated } from '../config/types';
import { LocationTypesEnum } from '../config/types';
import { MAX_LATITUDE, MAX_LONGITUDE, getBearing, getMaxRadius } from '../domain/locations';
import ducksStorage from '../local-storages/ducks';
import farmStorage from '../local-storages/farms';
import rentalDucksStorage from '../local-storages/rental-ducks';
import duckLocationsRepository from '../repository/duck-locations';
import userLocationsRepository from '../repository/user-locations';
import { getRandomInteger, randomFromSeed, toRecord } from '../utils';
import blockchainService from './blockchain';
import geolocationsServices from './geolocations';

class DucksInGameService {
    private getRandomOwnerLocation = async (duck: IDuck): Promise<TLocation> => {
        const blockHeader = await blockchainService.getEntropyBlockHeader();
        const seed = duck.owner + duck.assetId;

        return {
            type: LocationTypesEnum.Point,
            coordinates: [
                randomFromSeed({
                    seed: getRandomInteger(seed, blockHeader, 1),
                    min: -MAX_LONGITUDE,
                    max: MAX_LONGITUDE,
                }),
                randomFromSeed({
                    seed: getRandomInteger(seed, blockHeader, 2),
                    min: -MAX_LATITUDE,
                    max: MAX_LATITUDE,
                }),
            ],
        };
    };

    init = async () => {
        await ducksStorage.init();
        await rentalDucksStorage.init();
        await farmStorage.init();
    };

    getNextLocation = async (
        duck: IDuck,
        ownerLastLocation: TLocation | null,
    ): Promise<TLocation & WithLastUpdated> => {
        const eggMinDistance = appConfigService.getEggMinDistance();
        const magnetismInMeters = userService.getMagnetismDistance(duck.owner);
        const seed = duck.owner + duck.assetId;
        const radius = getMaxRadius(duck.huntPower, duck.name);

        const ownerLocation = ownerLastLocation ?? (await this.getRandomOwnerLocation(duck));
        const haveActiveGingerbread = await boosterService.doesUserHaveActiveGingerbread(duck.owner);
        const r = radius - magnetismInMeters;

        return geolocationsServices.getNextLocation(ownerLocation, seed, {
            minimalDistance: eggMinDistance,
            radius: haveActiveGingerbread ? Math.min(r, GingerbreadDucksRadius) : r,
        });
    };

    updateLocations = async () => {
        try {
            console.log('[DUCKS IN GAME] Updating Ducks locations...');
            const ownersLastLocations = await userLocationsRepository.getUsersLastLocationByAddresses(
                ducksStorage.getAllOwners(),
            );
            const ownersLocations = toRecord(
                ownersLastLocations,
                ({ address }) => address,
                ({ location }) => location,
            );

            const duckLocationsTransaction = duckLocationsRepository.transaction();

            await ducksStorage.each(async (duck) => {
                const ownerLastLocation = ownersLocations[duck.owner];
                const nextLocation = await ducksInGameService.getNextLocation(duck, ownerLastLocation);

                if (!duck.nextLocation) {
                    duck.nextLocation = nextLocation;
                    if (!duck.currentLocation) {
                        duck.currentLocation = duck.nextLocation;
                    }
                } else {
                    duck.currentLocation = duck.nextLocation;
                    duck.nextLocation = nextLocation;
                }

                const direction = getBearing(duck.currentLocation.coordinates, duck.nextLocation.coordinates);

                duckLocationsTransaction.upsert(
                    { duckId: duck.assetId },
                    { duck, currentHeight: blockchainService.currentHeight, ownerLastLocation, meta: { direction } },
                );
            });

            await duckLocationsTransaction.commit();
            await ducksStorage.save();
        } catch (error) {
            console.error('[DUCKS IN GAME] Error updating Ducks locations:', error);
        }
    };
}

const ducksInGameService = new DucksInGameService();

export default ducksInGameService;
