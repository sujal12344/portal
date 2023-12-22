import apiService from '../ApiService';
import dayjs from 'dayjs';
import { log } from '../utils';
import { IDuck } from '../config/types';

const TTL_MINUTES = 60;
const FIRE_ITEMS_FULL_COUNT = 5;
//TODO: probably cleaner way to implement this?
const now = new Date().getMonth();
const nowDay = new Date().getDate();
const isWinterTime = (now == 11 && nowDay > 21) || now == 0 || now == 1 || (now == 2 && nowDay < 21);
console.log('[WINTERTIME]', isWinterTime);
const PET_BONUS_MAP = {
    'ART-PLR_BEAR': {
        additionalLimit: 0,
        additionalCapacity: 25,
        additionalSteal: 0,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: 0,
    },
    'ART-CAT': {
        additionalLimit: 5,
        additionalCapacity: 0,
        additionalSteal: 0,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: 0,
    },
    'ART-PUG': {
        additionalLimit: 0,
        additionalCapacity: 5,
        additionalSteal: 0,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: 0,
    },
    'ART-HAMSTER': {
        additionalLimit: 3,
        additionalCapacity: 3,
        additionalSteal: 0,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: 0,
    },
    'ART-DEER': {
        additionalLimit: 0,
        additionalCapacity: 0,
        additionalSteal: 0.3,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: 0,
    },
    //TODO: MAKE THIS 60 BONUS ONLY DURING WINTERIMTE!!!!
    'ART-SLEDGE': {
        additionalLimit: 0,
        additionalCapacity: 0,
        additionalSteal: 0,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: isWinterTime ? 60 : 0,
    },
    'ART-CRACKER': {
        additionalLimit: 0,
        additionalCapacity: 0,
        additionalSteal: 0,
        easterEggCatchBonus: isWinterTime ? 5 : 0,
        additionalRangePinguin: 0,
        additionalRangeSledge: 0,
    },
    'ART-PINGUIN': {
        additionalLimit: 0,
        additionalCapacity: 0,
        additionalSteal: 0,
        easterEggCatchBonus: 0,
        additionalRangePinguin: 20,
        additionalRangeSledge: 0,
    },
};

interface IBonusFromPets {
    additionalLimit: number;
    additionalCapacity: number;
    additionalSteal: number;
    easterEggCatchBonus: number;
    additionalRangePinguin: number;
    additionalRangeSledge: number;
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
        const accumBonus = allBonusses.reduce(
            (total, added) => {
                return {
                    additionalLimit: total.additionalLimit + added.additionalLimit,
                    additionalCapacity: total.additionalCapacity + added.additionalCapacity,
                    additionalSteal: total.additionalSteal + added.additionalSteal,
                    easterEggCatchBonus: total.easterEggCatchBonus + added.easterEggCatchBonus,
                    additionalRangePinguin: total.additionalRangePinguin + added.additionalRangePinguin,
                    additionalRangeSledge: total.additionalRangeSledge + added.additionalRangeSledge,
                };
            },
            {
                additionalLimit: 0,
                additionalCapacity: 0,
                additionalSteal: 0,
                easterEggCatchBonus: 0,
                additionalRangePinguin: 0,
                additionalRangeSledge: 0,
            },
        );
        //TODO: CLEAN THIS TO LIMIT IT PROPERLY TO 1 SLEDGE AND 1 PINGUIN
        //TODO: refactor this to make it more dynamic
        return {
            additionalLimit: accumBonus.additionalLimit,
            additionalCapacity: accumBonus.additionalCapacity,
            additionalRangePinguin: accumBonus.additionalRangePinguin ? 20 : 0,
            additionalRangeSledge: accumBonus.additionalRangeSledge ? 60 : 0,
            additionalSteal: accumBonus.additionalSteal ? Math.max(accumBonus.additionalSteal, 0.3) : 0,
            easterEggCatchBonus: accumBonus.easterEggCatchBonus
                ? Math.max(accumBonus.easterEggCatchBonus, 5)
                : accumBonus.easterEggCatchBonus,
        };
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
                        //TODO: MAKE SURE ONLY 1 PET WORKS/DUCK TO PREVENT ABUSE
                        additionalLimit: acc.additionalLimit + pet.additionalLimit,
                        additionalCapacity: acc.additionalCapacity + pet.additionalCapacity,
                        additionalSteal: acc.additionalSteal + pet.additionalSteal,
                        additionalRangePinguin: acc.additionalRangePinguin + pet.additionalRangePinguin,
                        additionalRangeSledge: acc.additionalRangeSledge + pet.additionalRangeSledge,
                        easterEggCatchBonus: acc.easterEggCatchBonus + pet.easterEggCatchBonus,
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
