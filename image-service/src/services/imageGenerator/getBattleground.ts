import { AnimalPaths } from '../../types/animals';
import BattlegroundImageGenerator from '../StakeItemImageGenerator';
import wrapper from './wrapper';

const getBattleground = (color: string): string => {
    const battlegroundProperties = new BattlegroundImageGenerator({
        stakingItemColor: color,
        animalPath: AnimalPaths.FELINE,
    }).getProperties();

    return wrapper({
        styles: battlegroundProperties.styles,
        contents: battlegroundProperties.image,
    });
};

export default getBattleground;
