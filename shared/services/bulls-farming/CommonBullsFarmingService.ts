import { getAddress } from '$shared/domain/constants';
import CommonAnimalsFarmingService from '$shared/services/animals-farming/CommonAnimalsFarmingService';

const BULLS_FARMING_DAPP_ADDRESS = getAddress('BULLS_FARMING_DAPP');

abstract class CommonBullsFarmingService extends CommonAnimalsFarmingService {
    protected DAPP_ADDRESS = BULLS_FARMING_DAPP_ADDRESS;

    FARMING_ITEM_NAME = 'stables';
}

export default CommonBullsFarmingService;
