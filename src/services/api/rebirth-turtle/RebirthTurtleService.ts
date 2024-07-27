import { getAddress } from '$shared/domain/constants';
import CommonRebirthService from '$shared/services/rebirth';

import helperService from '../helper';

const TURTLE_REBIRTH_DAPP_ADDRESS = getAddress('TURTLE_REBIRTH_DAPP');
class FrontendRebirthTurtleService extends CommonRebirthService {
    helperService = helperService;

    protected DAPP_ADDRESS = TURTLE_REBIRTH_DAPP_ADDRESS;

    priceKey = 'turtleEggRebirthPrice';
}

export default FrontendRebirthTurtleService;
