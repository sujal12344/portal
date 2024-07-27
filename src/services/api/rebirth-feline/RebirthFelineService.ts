import { getAddress } from '$shared/domain/constants';
import CommonRebirthService from '$shared/services/rebirth';

import helperService from '../helper';

const REBIRTH_DAPP_ADDRESS = getAddress('FELINE_REBIRTH_DAPP');

class FrontendRebirthFelineService extends CommonRebirthService {
    helperService = helperService;

    protected DAPP_ADDRESS = REBIRTH_DAPP_ADDRESS;

    priceKey = 'currentPrice';
}

export default FrontendRebirthFelineService;
