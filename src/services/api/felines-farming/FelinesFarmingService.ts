import CommonFelinesFarmingService from '$shared/services/felines-farming/CommonFelinesFarmingService';
import { isDevEnv } from '$shared/utils';

import helperService from '../helper';

class FrontendFelinesFarmingService extends CommonFelinesFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = !isDevEnv() ? 3750000 : 2500000;
}

export default FrontendFelinesFarmingService;
