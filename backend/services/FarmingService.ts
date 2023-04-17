import CommonFarmingService from '$shared/services/farming';

import helperService from './HelperService';

class BackendFarmingService extends CommonFarmingService {
    protected helperService = helperService;
}

const farmingService = new BackendFarmingService();

export default farmingService;
