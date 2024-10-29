import express from 'express';
import achievementRoutes from './achievements';
import mutantsDetailsRouter from './details';
import manyMutantsRouter from './many';

const mutantsV2Router = express.Router();

mutantsV2Router.use(mutantsDetailsRouter);
mutantsV2Router.use(manyMutantsRouter);
mutantsV2Router.use(achievementRoutes);

export default mutantsV2Router;
