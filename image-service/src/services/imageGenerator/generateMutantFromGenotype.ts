import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths } from '../../types/animals';
import MutantImageGenerator from '../MutantImageGenerator';
import MutariumImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const generateMutantFromGenotype = (
    mutantGenotype: string,
    options: {
        mutariumColor?: string;
        world?: Worlds;
        items?: DuckConnections;
        grayscale?: boolean;
    } = {},
): string => {
    const { mutariumColor, grayscale } = options;
    try {
        const mutariumProperties = new MutariumImageGenerator({
            animalGenotype: mutantGenotype,
            stakingItemColor: mutariumColor,
            animalPath: AnimalPaths.MUTANTS,
        }).getProperties();
        const mutantImageGenerator = new MutantImageGenerator(mutantGenotype, { ...options, mutariumProperties });
        const styles = mutantImageGenerator.getComputedStyles();
        const contents = mutantImageGenerator.getComputedMutant();

        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log('[ERROR][MUTANT_IMAGE_GENERATION]', e);

        return wrapper({});
    }
};

export default generateMutantFromGenotype;
