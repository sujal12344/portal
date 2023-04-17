import CommonThirdPartyService from '$shared/services/third-party';
import { getAddress } from '$shared/domain/constants';

import helperService from './HelperService';

const METARACE_DAPP_ADDRESS = getAddress('METARACE_DAPP');

class BackendMetaraceService extends CommonThirdPartyService {
    protected DAPP_ADDRESS = METARACE_DAPP_ADDRESS;

    protected helperService = helperService;
}

const metaraceService = new BackendMetaraceService();

export default metaraceService;
