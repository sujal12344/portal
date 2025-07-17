import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import DuckImageGenerator from '../DuckImageGenerator';
import PerchImageGenerator from '../StakeItemImageGenerator';
import VPerchImageGenerator from '../vPerchImageGenerator';
import wrapper from './wrapper';

const generateDuckFromGenotype = (
    genotype: string,
    options: {
        perchColor?: string;
        world?: Worlds;
        druck?: string;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { perchColor, grayscale } = options;
    try {
        let perchProperties;
        if (genotype.includes('WWWWPAIN')) {
            perchProperties = '';
        } else {
            perchProperties =
                perchColor === 'P'
                    ? new VPerchImageGenerator({ duckGenotype: genotype, perchColor })
                    : new PerchImageGenerator({
                          animalGenotype: genotype,
                          stakingItemColor: perchColor,
                          animalPath: AnimalPaths.DUCK,
                      }).getProperties();
        }
        const duckImageGenerator = new DuckImageGenerator(genotype, { ...options, perchProperties });
        const styles = duckImageGenerator.getComputedStyles();
        const contents = duckImageGenerator.getComputedAnimal();
        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][DUCK_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateDuckFromGenotype;
