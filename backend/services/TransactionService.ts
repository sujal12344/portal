import * as wt from '@waves/waves-transactions';

import CommonTransactionService from '$shared/services/transaction';

import { NODE_URL, API_URL } from '../constants';
import helperService from './HelperService';
import { InvokeScriptTransaction } from '@waves/ts-types';
import { WithId, WithProofs } from '@waves/waves-transactions';

class BackendTransactionService extends CommonTransactionService {
    NODE_URL = NODE_URL;

    API_URL = API_URL;

    helperService = helperService;

    waitForTx = async (txId: string, timeout = 30_000) => {
        return wt.waitForTx(txId, { apiBase: NODE_URL, timeout });
    };

    invokeScript = async <Args extends any[]>(
        method: (...args: Args) => InvokeScriptTransaction & WithId & WithProofs,
        ...args: Args
    ): Promise<InvokeScriptTransaction & WithId & WithProofs> => {
        const transaction = method(...args);
        await wt.broadcast(transaction, NODE_URL);
        await this.waitForTx(transaction.id);

        return transaction;
    };
}

const transactionService = new BackendTransactionService();

export default transactionService;
