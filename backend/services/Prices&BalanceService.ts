import CommonPricesBalanceService from '$shared/services/prices-and-balance';

import { BACKEND_SWOPFI_URL, DUXPLORER_URL, ROUTING_SWOPFI_URL, API_URL } from '../constants';
import collectiveFarmService from './CollectiveFarmService';
import couponsService from './CouponsService';
import helperService from './HelperService';
import artefactService from './ArtefactService';
import accountBoosterService from './AccountBoosterService';
import incubatorService from './IncubatorService';

class BackendPricesBalanceService extends CommonPricesBalanceService {
    helperService = helperService;
    collectiveFarmService = collectiveFarmService;
    couponsService = couponsService;
    artefactService = artefactService;
    accountBoosterService = accountBoosterService;
    incubatorService = incubatorService;

    BACKEND_SWOPFI_URL = BACKEND_SWOPFI_URL;
    ROUTING_SWOPFI_URL = ROUTING_SWOPFI_URL;
    DUXPLORER_URL = DUXPLORER_URL;
    API_URL = API_URL;
}

const pricesBalanceService = new BackendPricesBalanceService();

export default pricesBalanceService;
