import express from 'express';
import marketplaceV1Router from './v1';

const marketplaceRouter = express.Router();

marketplaceRouter.use('/v1/marketplace', marketplaceV1Router);

export default marketplaceRouter;
