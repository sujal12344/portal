import express from 'express';

import rentalDucksRoutesV1 from './rentalDucksRoutesV1';

const rentalDucksRoutes = express.Router();

rentalDucksRoutes.use('/v1/rental-place', rentalDucksRoutesV1);

export default rentalDucksRoutes;
