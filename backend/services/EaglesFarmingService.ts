import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming';
import helperService from './HelperService';

const EAGLES_FARMING_DAPP_ADDRESS = getAddress('EAGLES_FARMING_DAPP');

class BackendEaglesFarmingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = EAGLES_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'perch';

    FARMING_CALCULATION_VALUE = process.env.NODE_ENV === 'production' ? 4530000 : 3460000;

    protected helperService = helperService;
}

const eaglesFarmingService = new BackendEaglesFarmingService();

export default eaglesFarmingService;
