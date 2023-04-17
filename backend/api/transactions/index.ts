import express from 'express';
import transactionsV1Router from './v1';

const transactionsRouter = express.Router();

transactionsRouter.use('/v1', transactionsV1Router);

export default transactionsRouter;
