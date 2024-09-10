import { getAddress } from '$shared/domain/constants';
import CommonRebirthService from '$shared/services/rebirth';

import helperService from '../helper';

const DUCK_REBIRTH_DAPP_ADDRESS = getAddress('DUCK_REBIRTH_DAPP');
class FrontendRebirthService extends CommonRebirthService {
    helperService = helperService;

    protected DAPP_ADDRESS = DUCK_REBIRTH_DAPP_ADDRESS;

    priceKey = 'currentPrice';
}

export default FrontendRebirthService;
