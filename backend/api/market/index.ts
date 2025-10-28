import express from 'express';
import pricingRoutes from './v2/pricing';
import signaturesRoutes from './v2/signatures';

const router = express.Router();

// V2 market routes
router.use('/v2/market', pricingRoutes);
router.use('/v2/market', signaturesRoutes);

export default router;
