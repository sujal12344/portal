import CommonGenesisDucklingService from '$shared/services/genesis-duckling';

import helperService from './HelperService';

class BackendGenesisDucklingService extends CommonGenesisDucklingService {
    protected helperService = helperService;
}

const genesisDucklingService = new BackendGenesisDucklingService();

export default genesisDucklingService;
