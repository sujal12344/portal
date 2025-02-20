import express from 'express';
import {
    parentsToCanineProcessor,
    parentsToDuckProcessor,
    parentsToFelineProcessor,
    parentsToTurtleProcessor,
} from '../sync/processors/cron-processors/parents-processor';

const parentsRouter = express.Router();

parentsRouter.patch('/parents-to-ducks', async (req, res) => {
    const { resetMirrored } = req.body;
    try {
        console.log('START - PARENTS TO DUCKS PROCESSOR');

        await parentsToDuckProcessor(resetMirrored);

        return res.status(200).json({ message: 'Parents to ducks processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-turtles', async (req, res) => {
    try {
        console.log('START - PARENTS TO TURTLES PROCESSOR');

        await parentsToTurtleProcessor();

        return res.status(200).json({ message: 'Parents to turtles processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-canines', async (req, res) => {
    try {
        console.log('START - PARENTS TO CANINES PROCESSOR');

        await parentsToCanineProcessor();

        return res.status(200).json({ message: 'Parents to canines processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-felines', async (req, res) => {
    try {
        console.log('START - PARENTS TO FELINES PROCESSOR');

        await parentsToFelineProcessor();

        return res.status(200).json({ message: 'Parents to felines processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default parentsRouter;
