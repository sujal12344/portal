import { getAddress } from '$shared/domain/constants';
import CommonRebirthService from '$shared/services/rebirth';

import helperService from '../helper';

const REBIRTH_DAPP_ADDRESS = getAddress('CANINE_REBIRTH_DAPP');

class FrontendRebirthCanineService extends CommonRebirthService {
    helperService = helperService;

    protected DAPP_ADDRESS = REBIRTH_DAPP_ADDRESS;

    priceKey = 'currentPrice';
}

export default FrontendRebirthCanineService;
