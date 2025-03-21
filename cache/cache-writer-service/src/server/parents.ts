import express from 'express';
import parentsProcessor, {
    parentsToCanineProcessor,
    parentsToDuckProcessor,
    parentsToEagleProcessor,
    parentsToFelineProcessor,
    parentsToMutantsProcessor,
    parentsToTurtleProcessor,
} from '../sync/processors/cron-processors/parents-processor';

const parentsRouter = express.Router();

parentsRouter.patch('/parents-to-ducks', async (req, res) => {
    try {
        console.info('START - PARENTS TO DUCKS PROCESSOR');

        await parentsToDuckProcessor();

        return res.status(200).json({ message: 'Parents to ducks processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-turtles', async (req, res) => {
    try {
        console.info('START - PARENTS TO TURTLES PROCESSOR');

        await parentsToTurtleProcessor();

        return res.status(200).json({ message: 'Parents to turtles processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-canines', async (req, res) => {
    try {
        console.info('START - PARENTS TO CANINES PROCESSOR');

        await parentsToCanineProcessor();

        return res.status(200).json({ message: 'Parents to canines processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-felines', async (req, res) => {
    try {
        console.info('START - PARENTS TO FELINES PROCESSOR');

        await parentsToFelineProcessor();

        return res.status(200).json({ message: 'Parents to felines processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-eagles', async (req, res) => {
    try {
        console.info('START - PARENTS TO EAGLES PROCESSOR');

        await parentsToEagleProcessor();

        return res.status(200).json({ message: 'Parents to eagles processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-mutants', async (req, res) => {
    try {
        console.info('START - PARENTS TO MUTANTS PROCESSOR');

        await parentsToMutantsProcessor();

        return res.status(200).json({ message: 'Parents to mutants processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/all-parents', async (req, res) => {
    try {
        console.info('START - PARENTS PROCESSOR');

        await parentsProcessor();

        return res.status(200).json({ message: 'Parents processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default parentsRouter;
