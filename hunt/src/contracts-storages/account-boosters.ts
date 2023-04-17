import type { AccountBoostersEntry, AdditionalFeedLimit, ContractDataUpdate } from '../types';
import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';

const isAdditionalFeedLimit = (
    update: ContractDataUpdate<AccountBoostersEntry['key']>,
): update is ContractDataUpdate<AdditionalFeedLimit['key']> => update.key.startsWith('limit_');

class AccountBoostersContractDataStorage extends ContractDataStorage<AccountBoostersEntry> {
    protected override ADDRESS = configService.getValue('ACCOUNT_BOOSTER_DAPP');

    private additionalFeedLimit = new Map<string, AdditionalFeedLimit['key']>();

    protected index(entry: ContractDataUpdate<AccountBoostersEntry['key']>) {
        super.index(entry);

        if (isAdditionalFeedLimit(entry)) {
            const [, address] = entry.key.split('_');
            if (entry.value === null) {
                this.additionalFeedLimit.delete(address);
            } else {
                this.additionalFeedLimit.set(address, entry.key);
            }
        }
    }

    getAdditionalFeedLimit = (address: string): number => {
        return this.get(this.additionalFeedLimit.get(address)) ?? 0;
    };
}

const accountBoostersStorage = new AccountBoostersContractDataStorage();

export default accountBoostersStorage;
