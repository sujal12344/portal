import CommonLegacyFarmingService from '$shared/services/legacyFarming';

import helperService from '../helper';

class FrontendLegacyFarmingService extends CommonLegacyFarmingService {
    protected helperService = helperService;
}

const legacyFarmingService = new FrontendLegacyFarmingService();

export default legacyFarmingService;
