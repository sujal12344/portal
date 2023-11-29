import apiService from '../ApiService';
import dayjs from 'dayjs';
import { log } from '../utils';

const TTL_MINUTES = 60;
const FIRE_ITEMS_FULL_COUNT = 5;

const PET_BONUS_MAP = {
    'ART-PLR_BEAR': {
        additionalLimit: 0,
        additionalCapacity: 25,
    },
    'ART-CAT': {
        additionalLimit: 5,
        additionalCapacity: 0,
    },
    'ART-PUG': {
        additionalLimit: 0,
        additionalCapacity: 5,
    },
    'ART-HAMSTER': {
        additionalLimit: 3,
        additionalCapacity: 3,
    },
};

interface IBonusFromPets {
    additionalLimit: number;
    additionalCapacity: number;
}

class WearableContractDataStorage {
    private recordByAddress = new Map<string, { lastConnectionDate: Date; cachedAt: Date }>();
    private recordByDuckId = new Map<string, IBonusFromPets & { cachedAt: Date }>();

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
                    return {
                        additionalLimit: acc.additionalLimit + pet.additionalLimit,
                        additionalCapacity: acc.additionalCapacity + pet.additionalCapacity,
                    };
                }
                return acc;
            },
            {
                additionalLimit: 0,
                additionalCapacity: 0,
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
