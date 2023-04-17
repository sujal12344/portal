import express from 'express';

import ducklingsRoutesV2 from './ducklingsRoutesV2';

const ducklingsRoutes = express.Router();

ducklingsRoutes.use('/v2/ducklings', ducklingsRoutesV2);

export default ducklingsRoutes;
