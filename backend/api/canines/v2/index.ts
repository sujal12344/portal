import express from 'express';
import caninesDetailsRouter from './details';
import manyCaninesRouter from './many';
import achievementRoutes from './achievements';

const caninesV2Router = express.Router();

caninesV2Router.use(caninesDetailsRouter);
caninesV2Router.use(manyCaninesRouter);
caninesV2Router.use(achievementRoutes);

export default caninesV2Router;
