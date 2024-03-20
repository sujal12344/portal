import apiService from '../ApiService';
import dayjs from 'dayjs';
import { log } from '../utils';
import { IDuck } from '../config/types';
import { PET_BONUS_MAP, filterPets } from '../utils/pets';
import { Season } from '../types/pet';

const TTL_MINUTES = 60;
const FIRE_ITEMS_FULL_COUNT = 5;

interface IBonusFromPets {
    pet?: string;
    additionalLimit: number;
    additionalCapacity: number;
    additionalSteal: number;
    easterEggCatchBonus: number;
    additionalRangePinguin: number;
    additionalRangeSledge: number;
    additionalRangeBunny: number;
    season?: Season;
}

class WearableContractDataStorage {
    private recordByAddress = new Map<string, { lastConnectionDate: Date; cachedAt: Date }>();
    private recordByDuckId = new Map<string, IBonusFromPets & { cachedAt: Date }>();

    async getTotalBonusFromPets(ducks: IDuck[]): Promise<IBonusFromPets> {
        const allBonusses = await Promise.all(
            ducks.map(function (d) {
                return wearableContractDataStorage.getDuckABonusFromPets(d.assetId);
            }),
        );

        const pets = filterPets(allBonusses);

        const accumBonus = pets.reduce(
            (total, added) => {
                return {
                    additionalLimit: total.additionalLimit + added.additionalLimit,
                    additionalCapacity: total.additionalCapacity + added.additionalCapacity,
                    additionalSteal: total.additionalSteal + added.additionalSteal,
                    easterEggCatchBonus: total.easterEggCatchBonus + added.easterEggCatchBonus,
                    additionalRangePinguin: total.additionalRangePinguin + added.additionalRangePinguin,
                    additionalRangeSledge: total.additionalRangeSledge + added.additionalRangeSledge,
                    additionalRangeBunny: total.additionalRangeBunny + added.additionalRangeBunny,
                };
            },
            {
                additionalLimit: 0,
                additionalCapacity: 0,
                additionalSteal: 0,
                easterEggCatchBonus: 0,
                additionalRangePinguin: 0,
                additionalRangeSledge: 0,
                additionalRangeBunny: 0,
            },
        );

        return accumBonus;
    }

    async getDuckABonusFromPets(duckId: string): Promise<IBonusFromPets> {
        const key = `${duckId}_bonus_from_pets`;
        const cached = this.recordByDuckId.get(key);

        if (cached && dayjs().diff(cached.cachedAt, 'minute') < TTL_MINUTES) {
            return cached;
        }

        const duckConnections = await apiService.getDuckConnections(duckId);

        const bonus: IBonusFromPets = duckConnections?.reduce(
            (acc, connection) => {
                const pet = PET_BONUS_MAP[connection.item.name];
                if (pet) {
                    console.log('[PET DUCKID]', duckId, pet);
                    return {
                        pet: connection.item.name,
                        duckId: duckId,
                        //TODO: MAKE SURE ONLY 1 PET WORKS/DUCK TO PREVENT ABUSE
                        additionalLimit: acc.additionalLimit + pet.additionalLimit,
                        additionalCapacity: acc.additionalCapacity + pet.additionalCapacity,
                        additionalSteal: acc.additionalSteal + pet.additionalSteal,
                        additionalRangePinguin: acc.additionalRangePinguin + pet.additionalRangePinguin,
                        additionalRangeSledge: acc.additionalRangeSledge + pet.additionalRangeSledge,
                        additionalRangeBunny: acc.additionalRangeBunny + pet.additionalRangeBunny,
                        easterEggCatchBonus: acc.easterEggCatchBonus + pet.easterEggCatchBonus,
                        season: pet.season,
                        seasonBonus: pet.seasonBonus,
                    };
                }
                return acc;
            },
            {
                additionalLimit: 0,
                additionalCapacity: 0,
                additionalSteal: 0,
                easterEggCatchBonus: 0,
                additionalRangePinguin: 0,
                additionalRangeSledge: 0,
                additionalRangeBunny: 0,
                season: null,
                seasonBonus: 0,
            },
        );

        this.recordByDuckId.set(key, {
            cachedAt: new Date(),
            ...bonus,
        });

        return bonus;
    }

    async getDuckAdditionalCapacityFromFireSuit(duckId: string): Promise<number> {
        const cached = this.recordByAddress.get(duckId);

        if (cached && dayjs().diff(cached.cachedAt, 'minute') < TTL_MINUTES) {
            if (cached.lastConnectionDate === null) {
                return 0;
            }

            const daysCount = dayjs().diff(cached.lastConnectionDate, 'day');

            return daysCount;
        }

        const duckConnections = await apiService.getDuckConnections(duckId);
        const fireItemsConnections = duckConnections?.filter((connection) =>
            connection.item.name.startsWith('ART-FIRE_'),
        );

        if (fireItemsConnections.length > 0) {
            log('[WearableContractDataStorage][FIRE ITEMS COUNT]', duckId, fireItemsConnections.length);
        }

        if (fireItemsConnections.length === FIRE_ITEMS_FULL_COUNT) {
            const [lastConnection] = fireItemsConnections.sort(
                (b, a) => new Date(a.connectedAt).getTime() - new Date(b.connectedAt).getTime(),
            );
            const daysCount = dayjs().diff(lastConnection.connectedAt, 'day');
            this.recordByAddress.set(duckId, {
                lastConnectionDate: lastConnection.connectedAt,
                cachedAt: new Date(),
            });
            return daysCount;
        }

        this.recordByAddress.set(duckId, {
            lastConnectionDate: null,
            cachedAt: new Date(),
        });

        return 0;
    }
}

const wearableContractDataStorage = new WearableContractDataStorage();

export default wearableContractDataStorage;
