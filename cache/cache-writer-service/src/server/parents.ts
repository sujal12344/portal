import express from 'express';
import ducksRepository from '../repositories/ducks';
import { fetchParentData, processDuck } from '../sync/processors/parents-to-ducks-processor';

const parentsRouter = express.Router();

parentsRouter.patch('/parents-to-ducks', async (req, res) => {
    try {
        console.log('START - PARENTS TO DUCKS PROCESSOR');

        const [ducks, parentData] = await Promise.all([ducksRepository.getNoParents(), fetchParentData()]);

        await Promise.all(ducks.map((duck) => processDuck(duck, parentData)));

        return res.status(200).json({ message: 'Parents to ducks processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default parentsRouter;
