import express from 'express';

import turtlesRepository from '../repositories/turtles';
import calculateTurtleBasePower from '../utils/calculateTurtleBasePower';

const basePowerRouter = express.Router();

basePowerRouter.patch('/turtles', async (req, res) => {
    try {
        console.log('START - TURTLES BASEPOWER PROCESSOR');

        const [turtles] = await Promise.all([turtlesRepository.getTurtlesWithoutBasePower()]);

        await Promise.all(
            turtles.map((turtle) => {
                return turtlesRepository.addBasePower(turtle.assetId, calculateTurtleBasePower(turtle.genotype));
            }),
        ).then(() => {
            console.log('All Turtles base power are defined.');
            console.log('Finishing base power processor.');
        });

        return res.status(200).json({ message: 'turtles basePower processor finished successfully!' });
    } catch (err) {
        res.status(500).json(err);
    }
});

export default basePowerRouter;
