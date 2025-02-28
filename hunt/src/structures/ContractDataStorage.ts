/* eslint-disable @typescript-eslint/no-unused-vars */
import type { IDataStateApi } from 'waves-grpc-services-client';

import { ONE_SECOND } from '../constants';
import type { ContractData, ContractDataUpdate } from '../types';
import { log, sleep } from '../utils';

type DataMap<Data extends ContractData> = { [T in Data as T['key']]: T['value'] };

abstract class ContractDataStorage<Data extends ContractData = ContractData> {
    private dataStateApi: IDataStateApi;
    private state: Partial<DataMap<Data>> = {};
    private listeners: Array<{
        clause: (update: ContractDataUpdate<Data['key']>) => boolean;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        handler: (update: ContractDataUpdate<Data['key']>) => any | Promise<any>;
    }> = [];
    private inited = false;

    protected abstract ADDRESS: string;

    protected index(entry: ContractDataUpdate<Data['key']>) {}

    private async fetchData(): Promise<Data[]> {
        try {
            return (await this.dataStateApi.fetchState(this.ADDRESS)) as Data[];
        } catch (e) {
            log(this.ADDRESS, 'contract data fetch failed. Retry after 5 seconds', e);
            await sleep(5 * ONE_SECOND);
            return this.fetchData();
        }
    }

    on(
        clause: (update: ContractDataUpdate<Data['key']>) => boolean,

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        handler: (update: ContractDataUpdate<Data['key']>) => any | Promise<any>,
    ) {
        this.listeners.push({ clause, handler });
    }

    parseUpdates(dataEntryUpdates: ContractDataUpdate[]): void {
        const contractDataUpdates = dataEntryUpdates.filter(({ address }) => address === this.ADDRESS);

        if (contractDataUpdates.length === 0) {
            return;
        }

        for (const update of contractDataUpdates) {
            if (update.value === null) {
                delete this.state[update.key];
            } else {
                this.state[update.key] = update.value;
            }
            this.index(update);
            for (const { clause, handler } of this.listeners) {
                if (clause(update)) {
                    handler(update);
                }
            }
        }
    }

    async init(dataStateApi: IDataStateApi): Promise<void> {
        if (this.inited) {
            return;
        }
        this.dataStateApi = dataStateApi;
        const data = await this.fetchData();

        for (const entry of data) {
            this.state[entry.key] = entry.value;
            this.index({ address: this.ADDRESS, key: entry.key, value: entry.value, oldValue: null });
        }
        this.inited = true;
    }

    getAll = (): Partial<DataMap<Data>> => this.state;

    get = <K extends keyof DataMap<Data>>(key: K): DataMap<Data>[K] | null => {
        return this.state[key] ?? null;
    };

    getMany = <K extends keyof DataMap<Data>>(keys: K[]): Array<DataMap<Data>[K]> => {
        return keys.map(this.get).filter((val) => val !== null);
    };
}

export default ContractDataStorage;
