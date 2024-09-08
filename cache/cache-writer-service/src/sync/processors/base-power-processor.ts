import turtlesRepository from '../../repositories/turtles';
import calculateTurtleBasePower from '../../utils/calculateTurtleBasePower';

// Just turtles have a calculable base power, so for now just will be created to fix the turtle issue.
const basePowerTurtleProcessor = async () => {
    console.log('Starting sync base power processor to Turtles');

    try {
        const [turtles] = await Promise.all([turtlesRepository.getTurtlesWithoutBasePower()]);
        await Promise.all(
            turtles.map((turtle) => {
                return turtlesRepository.addBasePower(turtle.assetId, calculateTurtleBasePower(turtle.genotype));
            }),
        ).then(() => {
            console.log('All turtles base power are defined.');
            console.log('Finishing base power processor.');
        });
    } catch (error) {
        console.log('ERROR basePower updated', error);
    }
};

export default basePowerTurtleProcessor;
