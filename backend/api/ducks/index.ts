import express from 'express';
import ducksV1Router from './v1';
import ducksV2Router from './v2';

const ducksRouter = express.Router();

ducksRouter.use('/v1/ducks', ducksV1Router);
ducksRouter.use('/v2/ducks', ducksV2Router);

export default ducksRouter;
