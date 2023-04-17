import { CacheApi } from '$shared/types';

import { get } from './common';

export const fetchTransaction = async (txId: txId): Promise<CacheApi.Transaction> =>
    get<CacheApi.Transaction>(`/v1/transactions/${txId}`);

export const fetchTransactionStatus = async (txId: txId): Promise<CacheApi.TransactionStatus> =>
    get<CacheApi.TransactionStatus>(`/v1/transactions/${txId}/status`);
