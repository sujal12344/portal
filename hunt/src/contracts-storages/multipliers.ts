import type { ContractDataUpdate, MultipliersEntry, RewardMultiplier, RewardMultiplierDuration } from '../types';
import { ONE_MINUTE, ONE_SECOND } from '../constants';
import { configService } from '../config/ConfigService';
import ContractDataStorage from '../structures/ContractDataStorage';

const durationToMs = (duration: string) => {
    const times = parseFloat(duration);
    const interval = duration.includes('m') ? ONE_MINUTE : duration.includes('s') ? ONE_SECOND : 1;

    return times * interval;
};

class MultipliersContractDataStorage extends ContractDataStorage<MultipliersEntry> {
    protected override ADDRESS = configService.getValue('HUNT_MULTIPLIERS_DAPP_ADDRESS');

    private recordByAddress = new Map<
        string,
        { startTs: number; multiplier: RewardMultiplier; duration: RewardMultiplierDuration }
    >();

    protected override index(entry: ContractDataUpdate<MultipliersEntry['key']>) {
        super.index(entry);

        if (/^multiplier_.*_ts$/.test(entry.key)) {
            const [, multiplier, duration, address] = entry.key.split('_') as [
                'multiplier',
                RewardMultiplier,
                RewardMultiplierDuration,
                string,
                'ts',
            ];
            if (entry.value === null) {
                this.recordByAddress.delete(address);
            } else {
                this.recordByAddress.set(address, {
                    duration,
                    multiplier,
                    startTs: entry.value as number,
                });
            }
        }
    }

    getActiveMultiplier = (address: string): number => {
        const record = this.recordByAddress.get(address);
        if (!record) {
            return 1;
        }
        const { startTs, multiplier, duration } = record;

        if (startTs < Date.now() - durationToMs(duration)) {
            return 1;
        }

        return parseFloat(multiplier.replace('x', ''));
    };
}

const multipliersContractDataStorage = new MultipliersContractDataStorage();

export default multipliersContractDataStorage;
