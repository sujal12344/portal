import apiService from '../ApiService';
import dayjs from 'dayjs';
import { log } from '../utils';

const TTL_MINUTES = 60;
const FIRE_ITEMS_FULL_COUNT = 5;

class WearableContractDataStorage {
    private recordByAddress = new Map<string, { lastConnectionDate: Date; cachedAt: Date }>();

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
