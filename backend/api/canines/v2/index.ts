import express from 'express';
import achievementRoutes from './achievements';
import caninesDetailsRouter from './details';
import manyCaninesRouter from './many';

const caninesV2Router = express.Router();

caninesV2Router.use(caninesDetailsRouter);
caninesV2Router.use(manyCaninesRouter);
caninesV2Router.use(achievementRoutes);

export default caninesV2Router;
