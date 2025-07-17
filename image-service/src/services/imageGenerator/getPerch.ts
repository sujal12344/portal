import { AnimalPaths } from '../../types/animals';
import PerchImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getPerch = (color: string): string => {
    const perchProperties = new PerchImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.DUCK,
    }).getProperties();

    return wrapper({
        styles: perchProperties.styles,
        contents: `${perchProperties.back}\n${perchProperties.front}`,
    });
};

export default getPerch;
