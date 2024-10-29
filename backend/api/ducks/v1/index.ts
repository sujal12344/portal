import express from 'express';

import ducksOnAddressRoutes from './address';
import nftRoutes from './nft';

const ducksV1Router = express.Router();

ducksV1Router.use(nftRoutes);
ducksV1Router.use(ducksOnAddressRoutes);

export default ducksV1Router;
