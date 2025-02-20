import CommonFarmingService from '$shared/services/farming';
import { isDevEnv } from '$shared/utils';

import helperService from '../helper';

class FrontendFarmingService extends CommonFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = !isDevEnv() ? 3750000 : 2500000;
}

const farmingService = new FrontendFarmingService();

export default farmingService;
