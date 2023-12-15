import type { IDataStateApi } from 'waves-grpc-services-client';

import type { ContractDataUpdate, RopedEgg } from '../types';
import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';
import goldenEggRepository from '../repository/golden-eggs';
import boostersService from '../BoostersService';

function extractBoosterData(key: string): { userAddress: string; boosterType: string } {
    // Split the key by underscore
    const parts = key.split('_');

    // The userAddress is always the last part before the random numbers
    // We split by underscore and take the second last part
    const userAddress = parts[parts.length - 2];

    // The boosterType is everything between the first and last underscore, excluding "booster"
    // We join them back with underscore
    const boosterType = parts.slice(1, -2).join('_');

    return { userAddress, boosterType };
}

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

        this.on(
            ({ key }) => key?.startsWith('booster_'),
            async ({ key, value: boosterId }) => {
                const { boosterType, userAddress } = extractBoosterData(key);
                await boostersService.activateBooster({
                    userAddress,
                    boosterType,
                    boosterId,
                });
            },
        );
    }
}

const ropeStorage = new RopeContractDataStorage();

export default ropeStorage;
