import express from 'express';

import turtlesOnAddressRoutes from './address';
import nftRoutes from './nft';

const turtlesV1Router = express.Router();

turtlesV1Router.use(nftRoutes);
turtlesV1Router.use(turtlesOnAddressRoutes);

export default turtlesV1Router;
