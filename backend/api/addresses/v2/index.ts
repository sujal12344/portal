import express from 'express';

import addressCaninesRouter from './canines';
import addressDucklingsRouter from './ducklings';
import addressDucksRouter from './ducks';
import addressFelinesRouter from './felines';
import addressMutantsRouter from './mutants';
import addressTurtlesRouter from './turtles';

const addressesV2Router = express.Router();

addressesV2Router.use(addressDucksRouter);
addressesV2Router.use(addressDucklingsRouter);
addressesV2Router.use(addressTurtlesRouter);
addressesV2Router.use(addressMutantsRouter);
addressesV2Router.use(addressCaninesRouter);
addressesV2Router.use(addressFelinesRouter);

export default addressesV2Router;
