import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming';
import { isDevEnv } from '$shared/utils';

import helperService from '../helper';

const EAGLES_FARMING_DAPP_ADDRESS = getAddress('EAGLES_FARMING_DAPP');

class FrontendEaglesBreedingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = EAGLES_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'perches';

    FARMING_CALCULATION_VALUE = !isDevEnv() ? 4530000 : 3460000;

    protected helperService = helperService;
}

export default FrontendEaglesBreedingService;
