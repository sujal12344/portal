import CommonThirdPartyService from '$shared/services/third-party';
import { getAddress } from '$shared/domain/constants';

import helperService from '../helper';

const METARACE_DAPP = getAddress('METARACE_DAPP');

class FrontendMetaraceService extends CommonThirdPartyService {
    DAPP_ADDRESS = METARACE_DAPP;

    helperService = helperService;
}

export default FrontendMetaraceService;
