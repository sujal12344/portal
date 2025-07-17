import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import BeachImageGenerator from '../StakeItemImageGenerator';
import TurtleImageGenerator from '../TurtleImageGenerator';
import wrapper from './wrapper';

const generateTurtleFromGenotype = (
    turtleGenotype: string,
    options: {
        beachColor?: string;
        world?: Worlds;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { beachColor, grayscale } = options;
    try {
        const beachProperties = new BeachImageGenerator({
            animalGenotype: turtleGenotype,
            stakingItemColor: beachColor,
            animalPath: AnimalPaths.TURTLE,
        }).getProperties();
        const turtleImageGenerator = new TurtleImageGenerator(turtleGenotype, {
            ...options,
            stakingItemProperties: beachProperties,
        });
        const styles = turtleImageGenerator.getComputedStyles();
        const contents = turtleImageGenerator.getComputedAnimal();
        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][TURTLE_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateTurtleFromGenotype;
