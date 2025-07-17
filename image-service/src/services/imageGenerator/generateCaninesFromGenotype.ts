import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import CaninesImageGenerator from '../CaninesImageGenerator';
import DockingAnimalImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const generateCanineFromGenotype = (
    canineGenotype: string,
    options: {
        dockingColor?: string;
        world?: Worlds;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { dockingColor, grayscale } = options;

    try {
        const dockingProperties = new DockingAnimalImageGenerator({
            animalGenotype: canineGenotype,
            stakingItemColor: dockingColor,
            animalPath: AnimalPaths.CANINE,
        }).getProperties();
        const canineImageGenerator = new CaninesImageGenerator(canineGenotype, {
            ...options,
            stakingItemProperties: dockingProperties,
        });
        const styles = canineImageGenerator.getComputedStyles();
        const contents = canineImageGenerator.getComputedAnimal();

        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][CANINE_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateCanineFromGenotype;
