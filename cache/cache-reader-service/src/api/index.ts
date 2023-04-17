import express from 'express';

import collectionFarmsRouter from './collective-farms';
import transactionsRouter from './transactions';
import addressesRouter from './addresses';
import ducklingsRouter from './ducklings';
import itemsRouter from './items';
import ducksRouter from './ducks';
import auctionsRouter from './auctions';
import rentalDucksRouter from './rental-ducks';

const apiRouter = express.Router();

apiRouter.use(collectionFarmsRouter);
apiRouter.use(addressesRouter);
apiRouter.use('/api/v1', collectionFarmsRouter);
apiRouter.use('/api/v1', transactionsRouter);
apiRouter.use('/api/v1', addressesRouter);
apiRouter.use('/api/v1', ducklingsRouter);
apiRouter.use('/api/v1', auctionsRouter);
apiRouter.use('/api/v1', itemsRouter);
apiRouter.use('/api/v1', ducksRouter);
apiRouter.use('/api/v1', rentalDucksRouter);

export default apiRouter;
