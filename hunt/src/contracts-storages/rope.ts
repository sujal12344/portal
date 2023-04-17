import type { IDataStateApi } from 'waves-grpc-services-client';

import type { ContractDataUpdate, RopedEgg } from '../types';
import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';
import goldenEggRepository from '../repository/golden-eggs';

class RopeContractDataStorage extends ContractDataStorage<RopedEgg> {
    protected override ADDRESS = configService.getValue('ROPE_DAPP_ADDRESS');

    private byEggId = new Map<string, RopedEgg['key']>();

    protected override index(entry: ContractDataUpdate<RopedEgg['key']>) {
        super.index(entry);
        if (!entry.key.startsWith('eggId_')) {
            return;
        }
        const [, eggId] = entry.key.split('_');
        if (entry.value === null) {
            this.byEggId.delete(eggId);
        } else {
            this.byEggId.set(eggId, entry.key);
        }
    }

    getByEggId = (eggId: string): string => {
        return this.get(this.byEggId.get(eggId));
    };

    isRoped(eggId: string, owner: string): boolean {
        return !!this.get(`eggId_${eggId}_${owner}`);
    }

    getRopedEgg = (eggId: string, owner: string): { amount: number; distance: number } | null => {
        const ropeData = this.get(`eggId_${eggId}_${owner}`);
        if (ropeData === null) {
            return null;
        }
        const [amount, distance] = ropeData.split(';');

        return {
            amount: Number(amount),
            distance: Number(distance),
        };
    };

    override async init(dataStateApi: IDataStateApi) {
        await super.init(dataStateApi);
        this.on(
            ({ key }) => key?.startsWith('eggId_'),
            async ({ key }) => {
                const [, eggId, userAddress] = key.split('_');
                await goldenEggRepository.setRopeUsage(eggId, userAddress);
            },
        );
    }
}

const ropeStorage = new RopeContractDataStorage();

export default ropeStorage;
