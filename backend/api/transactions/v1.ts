import express from 'express';

import { httpClientErrorHandler } from '$shared/domain/exceptions';
import { logError } from '$shared/services/log';

import cacheService from '../../services/CacheService';

const transactionsV1Router = express.Router();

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
