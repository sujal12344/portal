import { AnimalPaths } from '../../types/animals';
import DockingImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getDocking = (color: string): string => {
    const dockingProperties = new DockingImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.CANINE,
    }).getProperties();

    return wrapper({
        styles: dockingProperties.styles,
        contents: dockingProperties.image,
    });
};

export default getDocking;
