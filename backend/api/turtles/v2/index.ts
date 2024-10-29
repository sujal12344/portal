import express from 'express';
import achievementRoutes from './achievements';
import turtlesDetailsRouter from './details';
import manyTurtlesRouter from './many';

const turtlesV2Router = express.Router();

turtlesV2Router.use(turtlesDetailsRouter);
turtlesV2Router.use(manyTurtlesRouter);
turtlesV2Router.use(achievementRoutes);

export default turtlesV2Router;
