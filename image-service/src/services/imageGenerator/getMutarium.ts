import { AnimalPaths } from '../../types/animals';
import MutariumImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getMutarium = (color: string): string => {
    const mutariumProperties = new MutariumImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.MUTANTS,
    }).getProperties();

    return wrapper({
        styles: mutariumProperties.styles,
        contents: mutariumProperties.image,
    });
};

export default getMutarium;
