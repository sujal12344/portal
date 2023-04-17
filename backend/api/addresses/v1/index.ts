import express from 'express';

import addressDucksRouter from './ducks';
import addressItemsRouter from './items';
import addressSettingsRouter from './settings';

const addressesV1Router = express.Router();

addressesV1Router.use(addressDucksRouter);
addressesV1Router.use(addressItemsRouter);
addressesV1Router.use(addressSettingsRouter);

export default addressesV1Router;
