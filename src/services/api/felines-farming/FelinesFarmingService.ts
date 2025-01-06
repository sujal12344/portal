import CommonFelinesFarmingService from '$shared/services/felines-farming/CommonFelinesFarmingService';

import helperService from '../helper';

class FrontendFelinesFarmingService extends CommonFelinesFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = Number(import.meta.env.VITE_FARMING_CALCULATION_VALUE);
}

export default FrontendFelinesFarmingService;
