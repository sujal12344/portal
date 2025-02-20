import express from 'express';
import achievementRoutes from './achievements';
import eaglesDetailsRouter from './details';
import manyEaglesRouter from './many';

const eaglesV2Router = express.Router();

eaglesV2Router.use(eaglesDetailsRouter);
eaglesV2Router.use(manyEaglesRouter);
eaglesV2Router.use(achievementRoutes);

export default eaglesV2Router;
