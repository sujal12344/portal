import { ANIMAL_PREFIXES } from '$shared/enums';
import { AnimalPaths } from '../types/animals';
import AnimalImageGenerator from './AnimalImageGenerator';
import { COMMON_BULL_STYLE, BULL_PARAMETER } from './imageGenerator/constantsBull';

class BullImageGenerator extends AnimalImageGenerator {
    ANIMAL_PARAMETER = BULL_PARAMETER;

    COMMON_ANIMAL_STYLE = COMMON_BULL_STYLE;

    ANIMAL_PREFIXES = ANIMAL_PREFIXES.BULL;

    ANIMAL_PATH = AnimalPaths.BULL;
}

export default BullImageGenerator;
