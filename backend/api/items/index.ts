import express from 'express';
import itemsV1Router from './v1/ItemsRoutes';
import itemsV2Router from './v2';

const itemsRouter = express.Router();

itemsRouter.use('/v1/items', itemsV1Router);
itemsRouter.use('/v2/items', itemsV2Router);

export default itemsRouter;
