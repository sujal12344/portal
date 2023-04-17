import express from 'express';

import sendwyreRouter from './sendwyre';

const paymentV1Router = express.Router();

paymentV1Router.use(sendwyreRouter);

export default paymentV1Router;
