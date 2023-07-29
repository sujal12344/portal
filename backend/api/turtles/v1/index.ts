import express from 'express';

import nftRoutes from './nft';
import turtlesOnAddressRoutes from './address';

const turtlesV1Router = express.Router();

turtlesV1Router.use(nftRoutes);
turtlesV1Router.use(turtlesOnAddressRoutes);

export default turtlesV1Router;
