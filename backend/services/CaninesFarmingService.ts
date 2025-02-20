import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming/CommonAnimalsFarmingService';
import helperService from './HelperService';

const CANINES_FARMING_DAPP_ADDRESS = getAddress('CANINES_FARMING_DAPP');

class BackendCaninesFarmingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = CANINES_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'perch';

    FARMING_CALCULATION_VALUE = process.env.NODE_ENV === 'production' ? 3750000 : 2500000;

    protected helperService = helperService;
}

const caninesFarmingService = new BackendCaninesFarmingService();

export default caninesFarmingService;
