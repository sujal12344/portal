import express from 'express';
import mutantsDetailsRouter from './details';
import manyMutantsRouter from './many';
import achievementRoutes from './achievements';

const mutantsV2Router = express.Router();

mutantsV2Router.use(mutantsDetailsRouter);
mutantsV2Router.use(manyMutantsRouter);
mutantsV2Router.use(achievementRoutes);

export default mutantsV2Router;
