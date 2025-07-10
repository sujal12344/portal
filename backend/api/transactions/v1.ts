import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import cacheService from '../../services/CacheService';
import { parseNumber, parsePagination, parseSort, parseStringArray } from '../../utils';

const transactionsV1Router = express.Router();

transactionsV1Router.get('/transactions/invoke-script', async (req, res) => {
    const { page, size } = parsePagination(req);
    const sort = parseSort(req);
    const { dApp, sender, limit, from, to, functionName, txId } = req.query;
    const data = await cacheService.fetchInvokeScriptTransactions(
        {
            dApp: parseStringArray(dApp),
            sender: typeof sender === 'string' ? sender : '',
            limit: parseNumber(limit),
            from: parseNumber(from),
            to: parseNumber(to),
            functionName: parseStringArray(functionName),
            txId: parseStringArray(txId),
            page,
            size,
        },
        sort,
    );

    return res.status(200).json(data);
});

transactionsV1Router.get('/transactions/:txId/status', async (req, res) => {
    const { txId } = req.params;

    cacheService.fetchTransactionStatus(txId).then(
        (entity) => res.status(200).json(entity),
        (error) => {
            logError(error, '[ERROR][GET TRANSACTION STATUS]', txId);
            httpClientErrorHandler(error, res);
        },
    );
});

transactionsV1Router.get('/transactions/:txId', async (req, res) => {
    const { txId } = req.params;

    cacheService.fetchTransaction(txId).then(
        (entity) => res.status(200).json({ entity }),
        (error) => {
            httpClientErrorHandler(error, res);
        },
    );
});

export default transactionsV1Router;
