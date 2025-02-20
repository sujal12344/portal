import { EAGLE_COLORS, EagleColorNames, Eagles } from '$shared/constants/eagles';
import { getAddress } from '$shared/domain/constants';
import CommonAnimalsService from '../animals/CommonAnimalsService';

const EAGLES_INCUBATOR_DAPP = getAddress('EAGLES_INCUBATOR_DAPP');
const EAGLES_BREEDER_DAPP = getAddress('EAGLES_BREEDER_DAPP');

abstract class CommonEaglesService extends CommonAnimalsService {
    ANIMAL_ACRONYM = 'EAGL';

    ANIMAL_PATH = 'eagles';

    ANIMAL_CONSTANT = Eagles;

    ANIMAL_COLORS = EAGLE_COLORS;

    ANIMAL_COLORS_NAMES = EagleColorNames;

    INCUBATOR_DAPP_ADDRESS = EAGLES_INCUBATOR_DAPP;

    BREEDER_DAPP_ADDRESS = EAGLES_BREEDER_DAPP;

    FARMING_DAPP_ADDRESS = '';

    isAnimal = <T extends { name: string }>({ name }: T) => name.indexOf('EAGL-') === 0;
}

export default CommonEaglesService;
