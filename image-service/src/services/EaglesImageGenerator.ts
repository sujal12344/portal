import { ANIMAL_PREFIXES } from '$shared/enums';
import { AnimalPaths } from '../types/animals';
import AnimalImageGenerator from './AnimalImageGenerator';
import { COMMON_EAGLE_STYLE, EAGLE_PARAMETER } from './imageGenerator/constantsEagle';

class EagleImageGenerator extends AnimalImageGenerator {
    ANIMAL_PARAMETER = EAGLE_PARAMETER;

    COMMON_ANIMAL_STYLE = COMMON_EAGLE_STYLE;

    ANIMAL_PREFIXES = ANIMAL_PREFIXES.EAGL;

    ANIMAL_PATH = AnimalPaths.EAGLE;
}

export default EagleImageGenerator;
