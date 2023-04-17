import express from 'express';
import addressesV1Router from './v1';
import addressesV2Router from './v2';

const addressesRouter = express.Router();

addressesRouter.use('/v1/address', addressesV1Router);
addressesRouter.use('/v1/addresses', addressesV1Router);
addressesRouter.use('/v2/addresses', addressesV2Router);

export default addressesRouter;
