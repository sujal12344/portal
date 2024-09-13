import express from 'express';
import ducksRepository from '../repositories/ducks';
import { fetchParentData, proccessAnimal } from '../sync/processors/parents-processor';
import { configService } from '../../../cache-common/ConfigService';
import caninesRepository from '../repositories/canine';
import turtlesRepository from '../repositories/turtles';
import felinesRepository from '../repositories/feline';

const parentsRouter = express.Router();
const DUCK_BREEDER_DAPP_ADDRESS = configService.getValue('DUCK_BREEDER_DAPP_ADDRESS');
const TURTLES_BREEDER_DAPP_ADDRESS = configService.getValue('TURTLES_BREEDER_DAPP_ADDRESS');
const CANINES_BREEDER_DAPP_ADDRESS = configService.getValue('CANINES_BREEDER_DAPP_ADDRESS');
const FELINES_BREEDER_DAPP_ADDRESS = configService.getValue('FELINES_BREEDER_DAPP_ADDRESS');

parentsRouter.patch('/parents-to-ducks', async (req, res) => {
    try {
        console.log('START - PARENTS TO DUCKS PROCESSOR');

        const [ducks, parentData] = await Promise.all([
            ducksRepository.getNoParents(),
            fetchParentData(DUCK_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(ducks.map((duck) => proccessAnimal(duck, parentData, ducksRepository)));

        return res.status(200).json({ message: 'Parents to ducks processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-turtles', async (req, res) => {
    try {
        console.log('START - PARENTS TO TURTLES PROCESSOR');

        const [turtles, parentData] = await Promise.all([
            turtlesRepository.getNoParents(),
            fetchParentData(TURTLES_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(turtles.map((turtle) => proccessAnimal(turtle, parentData, turtlesRepository)));

        return res.status(200).json({ message: 'Parents to turtles processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-canines', async (req, res) => {
    try {
        console.log('START - PARENTS TO CANINES PROCESSOR');

        const [canines, parentData] = await Promise.all([
            caninesRepository.getNoParents(),
            fetchParentData(CANINES_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(canines.map((canine) => proccessAnimal(canine, parentData, caninesRepository)));

        return res.status(200).json({ message: 'Parents to canines processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

parentsRouter.patch('/parents-to-felines', async (req, res) => {
    try {
        console.log('START - PARENTS TO FELINES PROCESSOR');

        const [felines, parentData] = await Promise.all([
            felinesRepository.getNoParents(),
            fetchParentData(FELINES_BREEDER_DAPP_ADDRESS),
        ]);

        await Promise.all(felines.map((feline) => proccessAnimal(feline, parentData, felinesRepository)));

        return res.status(200).json({ message: 'Parents to felines processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default parentsRouter;
