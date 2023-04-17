import CommonGenesisDucklingService from '$shared/services/genesis-duckling';

import helperService from '../helper';

class FrontendGenesisDucklingService extends CommonGenesisDucklingService {
    helperService = helperService;
}

export default FrontendGenesisDucklingService;
