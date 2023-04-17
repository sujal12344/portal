import express from 'express';

import addressDucksRouter from './ducks';
import addressDucklingsRouter from './ducklings';

const addressesV2Router = express.Router();

addressesV2Router.use(addressDucksRouter);
addressesV2Router.use(addressDucklingsRouter);

export default addressesV2Router;
