import express from 'express';
import ducksDetailsRouter from './details';
import manyDucksRouter from './many';
import achievementRoutes from './achievements';

const ducksV2Router = express.Router();

ducksV2Router.use(manyDucksRouter);
ducksV2Router.use(ducksDetailsRouter);
ducksV2Router.use(achievementRoutes);

export default ducksV2Router;
