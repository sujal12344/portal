import express from 'express';
import turtlesDetailsRouter from './details';
import manyTurtlesRouter from './many';
import achievementRoutes from './achievements';

const turtlesV2Router = express.Router();

turtlesV2Router.use(turtlesDetailsRouter);
turtlesV2Router.use(manyTurtlesRouter);
turtlesV2Router.use(achievementRoutes);

export default turtlesV2Router;
