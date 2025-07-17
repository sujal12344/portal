import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import EaglesImageGenerator from '../EaglesImageGenerator';
import StakeItemImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const generateEagleFromGenotype = (
    eagleGenotype: string,
    options: {
        garageColor?: string;
        world?: Worlds;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { garageColor, grayscale } = options;

    try {
        const stakeItemProperties = new StakeItemImageGenerator({
            animalGenotype: eagleGenotype,
            stakingItemColor: garageColor,
            animalPath: AnimalPaths.EAGLE,
        }).getProperties();

        const eagleImageGenerator = new EaglesImageGenerator(eagleGenotype, {
            ...options,
            stakingItemProperties: stakeItemProperties,
        });
        const styles = eagleImageGenerator.getComputedStyles();
        const contents = eagleImageGenerator.getComputedAnimal();

        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][EAGLE_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateEagleFromGenotype;
