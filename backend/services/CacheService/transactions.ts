import { CacheApi, Sort } from '$shared/types';
import { Paged } from '$shared/types/cache-api';

import { get, getPaginated } from './common';

export const fetchTransaction = async (txId: txId): Promise<CacheApi.Transaction> =>
    get<CacheApi.Transaction>(`/v1/transactions/${txId}`);

export const fetchTransactionStatus = async (txId: txId): Promise<CacheApi.TransactionStatus> =>
    get<CacheApi.TransactionStatus>(`/v1/transactions/${txId}/status`);

export const fetchInvokeScriptTransactions = async (
    params: CacheApi.InvokeScriptTransactionsParams,
    sort: Sort,
): Promise<Paged<CacheApi.Transaction[]>> =>
    getPaginated<CacheApi.Transaction[]>(`/v1/transactions/invoke-script`, {
        ...params,
        sort: sort.length === 0 ? 'timestamp:DESC' : sort,
    });
