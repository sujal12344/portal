import express from 'express';

import collectionFarmsRouter from './collective-farms';
import transactionsRouter from './transactions';
import addressesRouter from './addresses';
import ducklingsRouter from './ducklings';
import itemsRouter from './items';
import ducksRouter from './ducks';
import turtlesRouter from './turtles';
import auctionsRouter from './auctions';
import rentalDucksRouter from './rental-ducks';
import healthRouter from './health';
import statisticsRouter from './statistics';
import boostersRouter from './boosters';
import richlistRouter from './richlist';
import caninesRouter from './canines';
import felinesRouter from './felines';

const apiRouter = express.Router();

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
apiRouter.use('/api/v1', rentalDucksRouter);
apiRouter.use('/api/v1', turtlesRouter);
apiRouter.use('/api/v1', caninesRouter);
apiRouter.use('/api/v1', felinesRouter);
apiRouter.use('/api/v1', statisticsRouter);
apiRouter.use('/api/v1', boostersRouter);
apiRouter.use('/api/v1', richlistRouter);
export default apiRouter;
