import express from 'express';
import felinesV2Router from './v2';

const felinesRouter = express.Router();

felinesRouter.use('/v2/felines', felinesV2Router);

export default felinesRouter;
