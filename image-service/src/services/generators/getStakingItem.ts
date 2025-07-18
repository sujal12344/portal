import { AnimalPaths, StakingItemName } from '../../types/animals';
import StakeItemImageGenerator from './items/StakeItemImageGenerator';
import VPerchImageGenerator from './animals/vPerchImageGenerator';
import wrapper from './wrapper';

// Configuration mapping for each staking item type
const STAKING_ITEM_CONFIG = {
    [StakingItemName.DUCK]: {
        animalPath: AnimalPaths.DUCK,
        imageGeneratorClass: StakeItemImageGenerator,
        specialCase: null,
        contentFormat: (properties: any) => `${properties.back}\n${properties.front}`,
        errorTag: 'PERCH_IMAGE_GENERATION',
    },
    [StakingItemName.TURTLE]: {
        animalPath: AnimalPaths.TURTLE,
        imageGeneratorClass: StakeItemImageGenerator,
        specialCase: null,
        contentFormat: (properties: any) => properties.image,
        errorTag: 'BEACH_IMAGE_GENERATION',
    },
    [StakingItemName.CANINE]: {
        animalPath: AnimalPaths.CANINE,
        imageGeneratorClass: StakeItemImageGenerator,
        specialCase: null,
        contentFormat: (properties: any) => properties.image,
        errorTag: 'DOCKING_IMAGE_GENERATION',
    },
    [StakingItemName.FELINE]: {
        animalPath: AnimalPaths.FELINE,
        imageGeneratorClass: StakeItemImageGenerator,
        specialCase: null,
        contentFormat: (properties: any) => properties.image,
        errorTag: 'BATTLEGROUND_IMAGE_GENERATION',
    },
    [StakingItemName.MUTANTS]: {
        animalPath: AnimalPaths.MUTANTS,
        imageGeneratorClass: StakeItemImageGenerator,
        specialCase: null,
        contentFormat: (properties: any) => properties.image,
        errorTag: 'MUTARIUM_IMAGE_GENERATION',
    },
    [StakingItemName.EAGLE]: {
        animalPath: AnimalPaths.EAGLE,
        imageGeneratorClass: StakeItemImageGenerator,
        specialCase: null,
        contentFormat: (properties: any) => properties.image,
        errorTag: 'GARAGE_IMAGE_GENERATION',
    },
} as const;

type StakingItemType = keyof typeof STAKING_ITEM_CONFIG;

const getStakingItem = (stakingItemType: StakingItemType, color?: string): string => {
    const config = STAKING_ITEM_CONFIG[stakingItemType];

    try {
        let properties: any;

        // Handle special case for VPerch (no color needed)
        if (stakingItemType === StakingItemName.DUCK && color === 'P') {
            properties = new VPerchImageGenerator({ perchColor: 'P' });
        } else if (color) {
            // Generate properties using the standard image generator
            properties = new config.imageGeneratorClass({
                stakingItemColor: color,
                animalPath: config.animalPath,
            }).getProperties();
        } else {
            // Return empty wrapper if no color provided
            return wrapper({ styles: '', contents: '' });
        }

        return wrapper({
            styles: properties.styles,
            contents: config.contentFormat(properties),
        });
    } catch (e) {
        console.error(`[ERROR][${config.errorTag}]`, e);
        return wrapper({ styles: '', contents: '' });
    }
};

// Convenience functions for backward compatibility
export const getPerch = (color: string) => getStakingItem(StakingItemName.DUCK, color);
export const getBeach = (color: string) => getStakingItem(StakingItemName.TURTLE, color);
export const getDocking = (color: string) => getStakingItem(StakingItemName.CANINE, color);
export const getBattleground = (color: string) => getStakingItem(StakingItemName.FELINE, color);
export const getMutarium = (color: string) => getStakingItem(StakingItemName.MUTANTS, color);
export const getGarage = (color: string) => getStakingItem(StakingItemName.EAGLE, color);
export const getVPerch = () => getStakingItem(StakingItemName.DUCK, 'P');

export default getStakingItem;
