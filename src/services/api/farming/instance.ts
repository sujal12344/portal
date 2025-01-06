import CommonFarmingService from '$shared/services/farming';

import helperService from '../helper';

class FrontendFarmingService extends CommonFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = Number(import.meta.env.VITE_FARMING_CALCULATION_VALUE);
}

const farmingService = new FrontendFarmingService();

export default farmingService;
