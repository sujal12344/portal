import express from 'express';
import addressesV1Router from './v1';

const addressesRouter = express.Router();

addressesRouter.use('/v1/payment', addressesV1Router);

export default addressesRouter;
