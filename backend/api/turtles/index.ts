import express from 'express';
import turtlesV1Router from './v1';
import turtlesV2Router from './v2';

const turtlesRouter = express.Router();

turtlesRouter.use('/v1/turtles', turtlesV1Router);
turtlesRouter.use('/v2/turtles', turtlesV2Router);

export default turtlesRouter;
