import express from 'express';
import achievementRoutes from './achievements';
import ducksDetailsRouter from './details';
import manyDucksRouter from './many';

const ducksV2Router = express.Router();

ducksV2Router.use(manyDucksRouter);
ducksV2Router.use(ducksDetailsRouter);
ducksV2Router.use(achievementRoutes);

export default ducksV2Router;
