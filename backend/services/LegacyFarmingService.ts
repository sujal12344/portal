import CommonLegacyFarmingService from '$shared/services/legacyFarming';

import helperService from './HelperService';

class BackendLegacyFarmingService extends CommonLegacyFarmingService {
    protected helperService = helperService;
}

const legacyFarmingService = new BackendLegacyFarmingService();

export default legacyFarmingService;
