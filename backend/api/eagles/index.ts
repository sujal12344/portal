import express from 'express';
import eaglesV2Router from './v2';

const eaglesRouter = express.Router();

eaglesRouter.use('/v2/eagles', eaglesV2Router);

export default eaglesRouter;
