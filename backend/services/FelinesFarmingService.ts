import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming';
import helperService from './HelperService';

const FELINES_FARMING_DAPP_ADDRESS = getAddress('FELINES_FARMING_DAPP');

class BackendFelinesFarmingService extends CommonAnimalsFarmingService {
    protected helperService = helperService;

    FARMING_ITEM_NAME = 'perch';

    protected DAPP_ADDRESS = FELINES_FARMING_DAPP_ADDRESS;
}

const felinesFarmingService = new BackendFelinesFarmingService();

export default felinesFarmingService;
