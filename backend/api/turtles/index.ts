import express from 'express';
import turtlesV1Router from './v1';

const turtlesRouter = express.Router();

turtlesRouter.use('/v1/turtles', turtlesV1Router);

export default turtlesRouter;
