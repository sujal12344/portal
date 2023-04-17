import type { ContractDataUpdate, HuntEntry, HuntUnlockTime } from '../types';
import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';

const isUnlockTime = (
    entry: ContractDataUpdate<HuntEntry['key']>,
): entry is ContractDataUpdate<HuntUnlockTime['key']> => /^duck_.*_unlockTime$/.test(entry.key);

class HuntContractDataStorage extends ContractDataStorage<HuntEntry> {
    protected override ADDRESS = process.env.HUNT_ADDRESS || configService.getValue('HUNT_DAPP');

    private ducksUnlockTimes = new Map<string, HuntUnlockTime['key']>();

    protected index(entry: ContractDataUpdate<HuntEntry['key']>) {
        super.index(entry);

        if (isUnlockTime(entry)) {
            const [, duckId] = entry.key.split('_');
            if (entry.value === null) {
                this.ducksUnlockTimes.delete(duckId);
            } else {
                this.ducksUnlockTimes.set(duckId, entry.key);
            }
        }
    }

    getDuckUnlockTime = (duckId: string): number | null => {
        return this.get(this.ducksUnlockTimes.get(duckId));
    };
}

const huntStorage = new HuntContractDataStorage();

export default huntStorage;
