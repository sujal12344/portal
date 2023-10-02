import farmsRepository from '../repository/farm';
import { measureTimeSpent } from '../utils';
import { IFarm } from '../database/models/farms';

class FarmStorage {
    protected farms = new Map<string, IFarm>();

    private empty = () => {
        this.farms = new Map();
    };

    init = async () => {
        const { start, logTime } = measureTimeSpent();
        start('[FARMS STORAGE][INIT] Farm cache init start');
        const farms = await farmsRepository.getAll();
        logTime((spentTime) => [
            '[FARMS STORAGE][INIT] Got',
            farms.length,
            'farms from cache in',
            spentTime.fromLast,
            'seconds',
        ]);
        for (const farm of farms) {
            this.add(farm);
        }
        logTime((spentTime) => ['[FARMS STORAGE][INIT] Farm cache init end in', spentTime.total, 'seconds']);
    };

    getAll = (): IFarm[] => {
        return [...this.farms.values()];
    };

    get = (farmId: string): IFarm | undefined => {
        return this.farms.get(farmId);
    };

    add = (farm: IFarm): void => {
        this.farms.set(farm.contract, farm);
    };

    alter = (farmId: string, props: Partial<IFarm>): void => {
        this.farms.set(farmId, {
            ...this.farms.get(farmId),
            ...props,
        });
    };

    count = (): number => {
        return this.farms.size;
    };

    each(handler: (farm: IFarm, assetId: string) => Promise<void>): Promise<void>;
    each(handler: (farm: IFarm, assetId: string) => void): void;
    async each(handler: (farm: IFarm, assetId: string) => void | Promise<void>): Promise<void> {
        for (const [assetId, farm] of this.farms.entries()) {
            await handler(farm, assetId);
        }
    }

    save = async (): Promise<void> => {
        if (process.env.LOCAL_PROD) {
            return;
        }
    };
}

const farmsStorage = new FarmStorage();

export default farmsStorage;
