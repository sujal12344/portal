import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming';
import { isDevEnv } from '$shared/utils';

import helperService from '../helper';

const BULLS_FARMING_DAPP_ADDRESS = getAddress('BULLS_FARMING_DAPP');

class FrontendBullsFarmingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = BULLS_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'stables';

    FARMING_CALCULATION_VALUE = !isDevEnv() ? 4530000 : 3460000;

    protected helperService = helperService;
}

export default FrontendBullsFarmingService;
