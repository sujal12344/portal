import type { IDuck } from '../config/types';
import { configService } from '../config/ConfigService';
import ducksRepository from '../repository/ducks';
import apiService from '../ApiService';

import { log, measureTimeSpent, unique } from '../utils';

const HUNT_DAPP = configService.getValue('HUNT_DAPP');
const XMAS_STBLE_DAPP_ADDRESS = configService.getValue('XMAS_STBLE_DAPP_ADDRESS');

class DucksStorage {
    protected ducks = new Map<string, IDuck>();
    protected byOwners = new Map<string, string[]>();

    private empty = () => {
        this.ducks = new Map();
        this.byOwners = new Map();
    };

    init = async () => {
        const { start, logTime } = measureTimeSpent();
        start('[DUCKS STORAGE][INIT] Ducks cache init start');
        const ducks = await ducksRepository.getAll();
        logTime((spentTime) => [
            '[DUCKS STORAGE][INIT] Got',
            ducks.length,
            'ducks from cache in',
            spentTime.fromLast,
            'seconds',
        ]);
        for (const duck of ducks) {
            this.add(duck);
        }
        await this.syncWithContract();
        logTime((spentTime) => ['[DUCKS STORAGE][INIT] Ducks cache init end in', spentTime.total, 'seconds']);
    };

    syncWithContract = async () => {
        const { start, logTime } = measureTimeSpent();
        start('[DUCKS STORAGE][SYNC] Getting ducks on hunt DApp...');
        const ducksOnContract = await apiService.getDucksOnAddress(HUNT_DAPP);
        const ducksOnXmasStable = await apiService.getAllXmasStbleDucks(XMAS_STBLE_DAPP_ADDRESS);

        const duckOnXmasStableNormalizedToOldApi = ducksOnXmasStable.map((duck) => {
            return { ...duck, huntPower: duck.rarity, rarity: duck.oldRarity };
        });

        const ducksOnHunt = [...ducksOnContract, ...duckOnXmasStableNormalizedToOldApi];
        console.log('STABLE DUCKS', ducksOnXmasStable);
        if (ducksOnHunt.length === 0) {
            log('[DUCKS STORAGE][SYNC] FOUND NO DUCKS ON CONTRACT');
        } else {
            logTime((spentTime) => [
                '[DUCKS STORAGE][SYNC] Got',
                ducksOnHunt.length,
                'ducks on DApp in',
                spentTime.fromLast,
                'seconds',
            ]);
        }
        const storedDucks = this.ducks;
        this.empty();

        for (const duck of ducksOnHunt) {
            this.add({
                ...storedDucks.get(duck.assetId),
                assetId: duck.assetId,
                name: duck.name,
                owner: duck.rentalDuck?.rentedBy || duck.owner,
                rarity: duck.rarity,
                huntPower: duck.huntPower,
                canBreed: duck.canBreed,
                assetOwner: duck.rentalDuck?.owner,
            });
        }
        logTime((spentTime) => ['[DUCKS STORAGE][SYNC] Finished sync in', spentTime.fromLast, 'seconds']);
    };

    getAll = (): IDuck[] => {
        return [...this.ducks.values()];
    };

    getAllOwners = (): string[] => {
        return [...this.byOwners.keys()];
    };

    get = (duckId: string): IDuck | undefined => {
        return this.ducks.get(duckId);
    };

    getOwnedByUser = (address: string): IDuck[] => {
        return (this.byOwners.get(address) ?? []).map(this.get);
    };

    add = (duck: IDuck): void => {
        this.ducks.set(duck.assetId, duck);
        this.byOwners.set(duck.owner, unique([...(this.byOwners.get(duck.owner) ?? []), duck.assetId]));
    };

    alter = (duckId: string, props: Partial<IDuck>): void => {
        this.ducks.set(duckId, {
            ...this.ducks.get(duckId),
            ...props,
        });
    };

    count = (): number => {
        return this.ducks.size;
    };

    each(handler: (duck: IDuck, assetId: string) => Promise<void>): Promise<void>;
    each(handler: (duck: IDuck, assetId: string) => void): void;
    async each(handler: (duck: IDuck, assetId: string) => void | Promise<void>): Promise<void> {
        for (const [assetId, duck] of this.ducks.entries()) {
            await handler(duck, assetId);
        }
    }

    save = async (): Promise<void> => {
        if (process.env.LOCAL_PROD) {
            return;
        }
        await ducksRepository.dumpDucksToCache([...this.ducks.values()]).catch((e) => {
            log('[ERROR][SAVING DUCKS INTO CACHE]', e);
        });
    };
}

const ducksStorage = new DucksStorage();

export default ducksStorage;
