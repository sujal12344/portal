import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming/CommonAnimalsFarmingService';

const EAGLES_FARMING_DAPP_ADDRESS = getAddress('EAGLES_FARMING_DAPP');

abstract class CommonEaglesFarmingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = EAGLES_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'perches';
}

export default CommonEaglesFarmingService;
