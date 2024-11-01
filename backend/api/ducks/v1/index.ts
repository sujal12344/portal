import express from 'express';

import nftRoutes from './nft';
import ducksOnAddressRoutes from './address';

const ducksV1Router = express.Router();

ducksV1Router.use(nftRoutes);
ducksV1Router.use(ducksOnAddressRoutes);

export default ducksV1Router;
