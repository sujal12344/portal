import { getAddress } from '$shared/domain/constants';
import CommonRebirthService from '$shared/services/rebirth';

import helperService from '../helper';

const REBIRTH_DAPP_ADDRESS = getAddress('EAGLE_REBIRTH_DAPP');

class FrontendRebirthEagleService extends CommonRebirthService {
    helperService = helperService;

    protected DAPP_ADDRESS = REBIRTH_DAPP_ADDRESS;

    priceKey = 'currentPrice';
}

export default FrontendRebirthEagleService;
