import express from 'express';

import { QR_HUNT_EVENT } from '$shared/enums';

import createEventRouter from './events';

const eventsRouter = express.Router();

eventsRouter.use('/permissionless', createEventRouter(QR_HUNT_EVENT.PERMISSIONLESS));
eventsRouter.use('/event/consensus', createEventRouter(QR_HUNT_EVENT.CONSENSUS));
eventsRouter.use('/event/nft-nyc', createEventRouter(QR_HUNT_EVENT.NFT_NYC));

export default eventsRouter;
