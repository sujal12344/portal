import express from 'express';
import itemsDetailsRouter from './details';

const itemsV2Router = express.Router();

itemsV2Router.use(itemsDetailsRouter);

export default itemsV2Router;
