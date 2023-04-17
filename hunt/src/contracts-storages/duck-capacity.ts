import type { AdditionalCapacityEntry, AdditionalCapacity, ContractDataUpdate } from '../types';
import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';

class DuckCapacityContractDataStorage extends ContractDataStorage<AdditionalCapacityEntry> {
    protected override ADDRESS = configService.getValue('DUCK_CAPACITY_ADDRESS');

    private additionalCapacityByDuck = new Map<string, AdditionalCapacity['key']>();

    protected override index(entry: ContractDataUpdate<AdditionalCapacityEntry['key']>): void {
        super.index(entry);

        if (entry.key.startsWith('added_capacity_') && !entry.key.includes('_debug_')) {
            const [, , duckId] = entry.key.split('_');

            if (entry.value === null) {
                this.additionalCapacityByDuck.delete(duckId);
            } else {
                this.additionalCapacityByDuck.set(duckId, entry.key);
            }
        }
    }

    getAdditionalCapacityByDuck = (duckId: string): number => {
        return this.get(this.additionalCapacityByDuck.get(duckId)) ?? 0;
    };
}

const duckCapacityStorage = new DuckCapacityContractDataStorage();

export default duckCapacityStorage;
