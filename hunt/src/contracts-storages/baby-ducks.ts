import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';
import type { BabyDucksEntry, ContractDataUpdate, UserFedAmount } from '../types';

class BabyDucksContractDataStorage extends ContractDataStorage<BabyDucksEntry> {
    protected ADDRESS = configService.getValue('BABY_DUCKS_DAPP_ADDRESS');

    private fedAmountByUser = new Map<string, UserFedAmount['key']>();

    protected index(entry: ContractDataUpdate<BabyDucksEntry['key']>) {
        super.index(entry);

        if (/^user_.*_feed$/.test(entry.key)) {
            const [, address] = entry.key.split('_');
            if (entry.value === null) {
                this.fedAmountByUser.delete(address);
            } else {
                this.fedAmountByUser.set(address, entry.key);
            }
        }
    }

    getUserFedAmount = (userAddress: string): number => {
        return this.get(this.fedAmountByUser.get(userAddress)) ?? 0;
    };
}

const babyDucksStorage = new BabyDucksContractDataStorage();

export default babyDucksStorage;
