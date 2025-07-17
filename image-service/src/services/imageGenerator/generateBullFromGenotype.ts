import { log } from '$shared/services/log';
import { AnimalPaths } from '../../types/animals';
import BullsImageGenerator from '../BullsImageGenerator';
import StakeItemImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const generateBullFromGenotype = (
    bullGenotype: string,
    options: { garageColor?: string; world?: any; items?: any; grayscale?: boolean } = {},
): string => {
    try {
        const bullImageGenerator = new BullsImageGenerator(bullGenotype, {
            ...options,
            stakingItemProperties: new StakeItemImageGenerator({
                animalGenotype: bullGenotype,
                stakingItemColor: options.garageColor,
                animalPath: AnimalPaths.BULL,
            }).getProperties(),
        });
        return wrapper({
            styles: bullImageGenerator.getComputedStyles(),
            contents: bullImageGenerator.getComputedAnimal(),
            grayscale: options.grayscale,
        });
    } catch (e) {
        log('[ERROR][BULL_IMAGE_GENERATION]', e);
        return wrapper({});
    }
};

export default generateBullFromGenotype;
