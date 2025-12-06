import express from 'express';

import addressesRouter from './addresses';
import auctionsRouter from './auctions';
import boostersRouter from './boosters';
import bullsRouter from './bulls';
import caninesRouter from './canines';
import collectionFarmsRouter from './collective-farms';
import ducklingsRouter from './ducklings';
import ducksRouter from './ducks';
import felinesRouter from './felines';
import healthRouter from './health';
import itemsRouter from './items';
import mutantsRouter from './mutants';
import nftsRouter from './nfts';
import rentalDucksRouter from './rental-ducks';
import statisticsRouter from './statistics';
import transactionsRouter from './transactions';
import turtlesRouter from './turtles';
import eaglesRouter from './eagles';
import cacheHeightMiddleware from '../middleware/cache-height-middleware';

const apiRouter = express.Router();

// Add cache height to all responses so clients can detect stale data
apiRouter.use(cacheHeightMiddleware);
apiRouter.use(collectionFarmsRouter);
apiRouter.use(addressesRouter);
apiRouter.use(healthRouter);
apiRouter.use('/api/v1', collectionFarmsRouter);
apiRouter.use('/api/v1', transactionsRouter);
apiRouter.use('/api/v1', addressesRouter);
apiRouter.use('/api/v1', ducklingsRouter);
apiRouter.use('/api/v1', auctionsRouter);
apiRouter.use('/api/v1', itemsRouter);
apiRouter.use('/api/v1', ducksRouter);
apiRouter.use('/api/v1', mutantsRouter);
apiRouter.use('/api/v1', eaglesRouter);
apiRouter.use('/api/v1', bullsRouter);
apiRouter.use('/api/v1', rentalDucksRouter);
apiRouter.use('/api/v1', turtlesRouter);
apiRouter.use('/api/v1', caninesRouter);
apiRouter.use('/api/v1', felinesRouter);
apiRouter.use('/api/v1', statisticsRouter);
apiRouter.use('/api/v1', boostersRouter);
apiRouter.use('/api/v1', nftsRouter);
export default apiRouter;
