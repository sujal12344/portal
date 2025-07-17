import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import FelinesImageGenerator from '../FelinesImageGenerator';
import DockingAnimalImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const generateFelineFromGenotype = (
    felineGenotype: string,
    options: {
        battlegroundColor?: string;
        world?: Worlds;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { battlegroundColor, grayscale } = options;

    try {
        const battlegroundsProperties = new DockingAnimalImageGenerator({
            animalGenotype: felineGenotype,
            stakingItemColor: battlegroundColor,
            animalPath: AnimalPaths.FELINE,
        }).getProperties();

        const felineImageGenerator = new FelinesImageGenerator(felineGenotype, {
            ...options,
            stakingItemProperties: battlegroundsProperties,
        });
        const styles = felineImageGenerator.getComputedStyles();
        const contents = felineImageGenerator.getComputedAnimal();

        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][FELINE_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateFelineFromGenotype;
