import express from 'express';
import mutantsV2Router from './v2';

const mutantsRouter = express.Router();

mutantsRouter.use('/v2/mutants', mutantsV2Router);

export default mutantsRouter;
