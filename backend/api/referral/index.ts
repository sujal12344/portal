import express from 'express';
import referralsRouter from './referral';

const referralRouter = express.Router();

referralRouter.use('/v1', referralsRouter);

export default referralRouter;
