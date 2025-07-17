import { AnimalPaths } from '../../types/animals';
import GarageImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getGarage = (color: string): string => {
    const garageProperties = new GarageImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.EAGLE,
    }).getProperties();

    return wrapper({
        styles: garageProperties.styles,
        contents: garageProperties.image,
    });
};

export default getGarage;
