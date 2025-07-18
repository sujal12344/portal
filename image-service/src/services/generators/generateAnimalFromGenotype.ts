import { Worlds } from '$shared/enums';
import { log } from '$shared/services/log';
import type { DuckConnections } from '$shared/types';

import { AnimalPaths, StakingItemName } from '../../types/animals';
import { createAnimalImageGenerator } from './animals/UnifiedAnimalImageGenerator';
import MutantImageGenerator from './animals/MutantImageGenerator';
import StakeItemImageGenerator from './items/StakeItemImageGenerator';
import VPerchImageGenerator from './animals/vPerchImageGenerator';
import wrapper from './wrapper';

// Configuration mapping for each animal type
const ANIMAL_CONFIG = {
    [AnimalPaths.DUCK]: {
        stakingItemName: StakingItemName.DUCK,
        getComputedMethod: 'getComputedAnimal',
        specialCase: (genotype: string, perchColor?: string) => {
            if (genotype.includes('WWWWPAIN')) {
                return '';
            }
            return perchColor === 'P' ? new VPerchImageGenerator({ duckGenotype: genotype, perchColor }) : null;
        },
        errorTag: 'DUCK_IMAGE_GENERATION',
    },
    [AnimalPaths.TURTLE]: {
        stakingItemName: StakingItemName.TURTLE,
        getComputedMethod: 'getComputedAnimal',
        errorTag: 'TURTLE_IMAGE_GENERATION',
    },
    [AnimalPaths.CANINE]: {
        stakingItemName: StakingItemName.CANINE,
        getComputedMethod: 'getComputedAnimal',
        errorTag: 'CANINE_IMAGE_GENERATION',
    },
    [AnimalPaths.FELINE]: {
        stakingItemName: StakingItemName.FELINE,
        getComputedMethod: 'getComputedAnimal',
        errorTag: 'FELINE_IMAGE_GENERATION',
    },
    [AnimalPaths.MUTANTS]: {
        stakingItemName: StakingItemName.MUTANTS,
        getComputedMethod: 'getComputedMutant',
        errorTag: 'MUTANT_IMAGE_GENERATION',
    },
    [AnimalPaths.EAGLE]: {
        stakingItemName: StakingItemName.EAGLE,
        getComputedMethod: 'getComputedAnimal',
        errorTag: 'EAGLE_IMAGE_GENERATION',
    },
    [AnimalPaths.BULL]: {
        stakingItemName: StakingItemName.EAGLE, // Bull uses garage color like eagle
        getComputedMethod: 'getComputedAnimal',
        errorTag: 'BULL_IMAGE_GENERATION',
    },
} as const;

type AnimalType = keyof typeof ANIMAL_CONFIG;

interface GenerateOptions {
    stakingItemColor?: string;
    world?: Worlds;
    items?: DuckConnections;
    grayscale?: boolean;
    druck?: string;
}

const generateAnimalFromGenotype = (
    animalType: AnimalType,
    genotype: string,
    options: GenerateOptions = {},
): string => {
    const { stakingItemColor, grayscale } = options;
    const config = ANIMAL_CONFIG[animalType];

    try {
        let stakingItemProperties: any = { styles: '', front: '', back: '', image: '' };
        let mutariumProperties: any = { styles: '', image: '' };

        // Handle special case for ducks with VPerch
        if ('specialCase' in config && config.specialCase) {
            const specialResult = config.specialCase(genotype, stakingItemColor);
            if (specialResult !== null) {
                stakingItemProperties = specialResult;
            }
        }

        // Generate staking item properties if not handled by special case
        if (!stakingItemProperties.styles && stakingItemColor) {
            stakingItemProperties = new StakeItemImageGenerator({
                animalGenotype: genotype,
                stakingItemColor,
                animalPath: animalType,
            }).getProperties();
        }

        // For mutants, also generate mutarium properties
        if (animalType === AnimalPaths.MUTANTS && stakingItemColor) {
            mutariumProperties = new StakeItemImageGenerator({
                animalGenotype: genotype,
                stakingItemColor,
                animalPath: animalType,
            }).getProperties();
        }

        // Create the appropriate image generator
        let imageGenerator;
        if (animalType === AnimalPaths.MUTANTS) {
            // Mutants still use their own generator for now
            imageGenerator = new MutantImageGenerator(genotype, {
                ...options,
                mutariumProperties,
            });
        } else {
            // Use unified generator for all other animals
            imageGenerator = createAnimalImageGenerator(animalType, genotype, {
                ...options,
                stakingItemProperties,
            });
        }

        // Get styles and contents using the appropriate method
        const styles = imageGenerator.getComputedStyles();
        const contents = imageGenerator[config.getComputedMethod]();

        return wrapper({ styles, contents, grayscale });
    } catch (e) {
        log(`[ERROR][${config.errorTag}]`, e);
        return wrapper({});
    }
};

// Convenience functions for backward compatibility
export const generateDuckFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.DUCK, genotype, options);

export const generateTurtleFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.TURTLE, genotype, options);

export const generateCanineFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.CANINE, genotype, options);

export const generateFelineFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.FELINE, genotype, options);

export const generateMutantFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.MUTANTS, genotype, options);

export const generateEagleFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.EAGLE, genotype, options);

export const generateBullFromGenotype = (genotype: string, options: GenerateOptions = {}) =>
    generateAnimalFromGenotype(AnimalPaths.BULL, genotype, options);

export default generateAnimalFromGenotype;
