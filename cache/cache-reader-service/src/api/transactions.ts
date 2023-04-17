import express from 'express';

import transactionsServices from '../services/transactions-services';
import { apiEntityResolver } from '../domain/api';

const transactionsRouter = express.Router();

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
