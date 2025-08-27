import { AnimalPaths } from '../../types/animals';
import RanchImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getRanch = (color: string): string => {
    const ranchProperties = new RanchImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.BULL,
    }).getProperties();

    return wrapper({
        styles: ranchProperties.styles,
        contents: ranchProperties.image,
    });
};

export default getRanch;
