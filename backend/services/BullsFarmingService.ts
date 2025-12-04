import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming';
import helperService from './HelperService';

const BULLS_FARMING_DAPP_ADDRESS = getAddress('BULLS_FARMING_DAPP');

class BackendBullsFarmingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = BULLS_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'stables';

    FARMING_CALCULATION_VALUE = process.env.NODE_ENV === 'production' ? 4530000 : 3460000;

    protected helperService = helperService;
}

const bullsFarmingService = new BackendBullsFarmingService();

export default bullsFarmingService;
