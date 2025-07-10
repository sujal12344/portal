import express from 'express';

import { apiEntityResolver, apiListResolver, isSort } from '../domain/api';
import transactionsServices from '../services/transactions-services';
import transactionsRepository from '../repository/transactions-repository';
import getQueryParams from '../utils/getQueryParams';

const transactionsRouter = express.Router();

transactionsRouter.get('/transactions/invoke-script', async (req, res) => {
    return apiListResolver(async () => {
        const { dApp, sender, limit, from, to, functionName, txId, sort, size, page } = getQueryParams(req.query, {
            dApp: { type: 'string[]' },
            sender: { type: 'string' },
            limit: { type: 'number' },
            from: { type: 'number' },
            to: { type: 'number' },
            functionName: { type: 'string[]' },
            txId: { type: 'string[]' },
            sort: { type: isSort },
            size: { type: 'number' },
            page: { type: 'number' },
        });
        const response = await transactionsRepository.getInvokeScripts(
            {
                dApp,
                sender,
                limit,
                from,
                to,
                functionName,
                txId,
            },
            sort,
            { size, page },
        );

        const transactions = response[0].data;

        return {
            data: transactions,
            pagination: { totalSize: response[0]?.metadata[0]?.totalCount ?? 0, page, pageSize: size },
        };
    }, res);
});

transactionsRouter.get('/transactions/:txId/status', async (req, res) => {
    const { txId } = req.params;

    return apiEntityResolver(async () => {
        const { status } = await transactionsServices.getTransactionStatus(txId);

        return { entity: { txId, status } };
    }, res);
});

transactionsRouter.get('/transactions/:txId', async (req, res) => {
    const { txId } = req.params;

    return apiEntityResolver(async () => {
        const tx = await transactionsServices.getTransaction(txId);

        return { entity: tx };
    }, res);
});

export default transactionsRouter;
