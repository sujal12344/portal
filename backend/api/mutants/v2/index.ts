import express from 'express';

import nftRoutes from './nft';
import mutantsOnAddressRoutes from './address';

const mutantsV2Router = express.Router();

mutantsV2Router.use(nftRoutes);
mutantsV2Router.use(mutantsOnAddressRoutes);

export default mutantsV2Router;
