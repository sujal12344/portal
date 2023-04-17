import express from 'express';
import ducksDetailsRouter from './details';
import manyDucksRouter from './many';

const ducksV2Router = express.Router();

ducksV2Router.use(ducksDetailsRouter);
ducksV2Router.use(manyDucksRouter);

export default ducksV2Router;
