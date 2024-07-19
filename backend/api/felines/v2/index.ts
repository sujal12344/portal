import express from 'express';
import felinesDetailsRouter from './details';
import manyFelinesRouter from './many';
import achievementRoutes from './achievements';

const felinesV2Router = express.Router();

felinesV2Router.use(felinesDetailsRouter);
felinesV2Router.use(manyFelinesRouter);
felinesV2Router.use(achievementRoutes);

export default felinesV2Router;
