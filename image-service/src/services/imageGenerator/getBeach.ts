import { AnimalPaths } from '../../types/animals';
import BeachImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getBeach = (color: string): string => {
    const beachProperties = new BeachImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.TURTLE,
    }).getProperties();

    return wrapper({
        styles: beachProperties.styles,
        contents: beachProperties.image,
    });
};

export default getBeach;
