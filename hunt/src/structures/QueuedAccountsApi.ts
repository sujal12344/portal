import { AccountsApi, type StateData } from 'waves-grpc-services-client';
import { configService } from '../config/ConfigService';
import { measureTimeSpent } from '../utils';

class QueuedAccountsApi extends AccountsApi {
    protected queue: Array<() => Promise<StateData[]>> = [];

    override async fetchState(address: string): Promise<StateData[]> {
        this.grpcUri = configService.getValue('API_GRPC_URL');
        //eslint-disable-next-line no-async-promise-executor
        const promise = new Promise<StateData[]>(async (resolve) => {
            this.queue.push(() => promise);
            if (this.queue.length > 1) {
                const last = this.queue.shift();
                await last?.();
            }
            const { start, logTime } = measureTimeSpent();
            start('[ACCOUNTS API]', address, 'state fetch start...');
            resolve(await super.fetchState(address));
            logTime((spentTime) => ['[ACCOUNTS API]', address, 'state fetch completed in', spentTime.total, 'seconds']);
        });
        return promise;
    }
}

export default QueuedAccountsApi;
