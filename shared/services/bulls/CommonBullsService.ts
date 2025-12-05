import { BULL_COLORS, BullColorNames, Bulls } from '$shared/constants/bulls';
import { getAddress } from '$shared/domain/constants';
import CommonAnimalsService from '../animals/CommonAnimalsService';

const BULLS_INCUBATOR_DAPP = getAddress('BULLS_INCUBATOR_DAPP');
const BULLS_BREEDER_DAPP = getAddress('BULLS_BREEDER_DAPP');
const BULLS_FARMING_DAPP = getAddress('BULLS_FARMING_DAPP');

abstract class CommonBullsService extends CommonAnimalsService {
    ANIMAL_ACRONYM = 'BULL';

    ANIMAL_PATH = 'bulls';

    ANIMAL_CONSTANT = Bulls;

    ANIMAL_COLORS = BULL_COLORS;

    ANIMAL_COLORS_NAMES = BullColorNames;

    INCUBATOR_DAPP_ADDRESS = BULLS_INCUBATOR_DAPP;

    BREEDER_DAPP_ADDRESS = BULLS_BREEDER_DAPP;

    FARMING_DAPP_ADDRESS = BULLS_FARMING_DAPP;

    isAnimal = <T extends { name: string }>({ name }: T) => name.indexOf('BULL-') === 0;
}

export default CommonBullsService;
