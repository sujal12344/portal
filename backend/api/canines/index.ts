import express from 'express';
import caninesV2Router from './v2';

const caninesRouter = express.Router();

caninesRouter.use('/v2/canines', caninesV2Router);

export default caninesRouter;
