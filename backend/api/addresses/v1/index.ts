import express from 'express';

import addressDucksRouter from './ducks';
import addressItemsRouter from './items';
import addressSettingsRouter from './settings';
import addressTurtlesRouter from './turtles';

const addressesV1Router = express.Router();

addressesV1Router.use(addressDucksRouter);
addressesV1Router.use(addressItemsRouter);
addressesV1Router.use(addressSettingsRouter);
addressesV1Router.use(addressTurtlesRouter);

export default addressesV1Router;
