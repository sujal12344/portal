import express from 'express';

import addressDucksRouter from './ducks';
import addressDucklingsRouter from './ducklings';
import addressCaninesRouter from './canines';
import addressFelinesRouter from './felines';
import addressTurtlesRouter from './turtles';
import addressMutantsRouter from './mutants';

const addressesV2Router = express.Router();

addressesV2Router.use(addressDucksRouter);
addressesV2Router.use(addressDucklingsRouter);
addressesV2Router.use(addressTurtlesRouter);
addressesV2Router.use(addressMutantsRouter);
addressesV2Router.use(addressCaninesRouter);
addressesV2Router.use(addressFelinesRouter);

export default addressesV2Router;
