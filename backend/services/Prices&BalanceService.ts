import CommonPricesBalanceService from '$shared/services/prices-and-balance';

import { API_URL, BACKEND_SWOPFI_URL, DUXPLORER_URL, ROUTING_SWOPFI_URL } from '../constants';
import accountBoosterService from './AccountBoosterService';
import artefactService from './ArtefactService';
import collectiveFarmService from './CollectiveFarmService';
import couponsService from './CouponsService';
import helperService from './HelperService';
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
