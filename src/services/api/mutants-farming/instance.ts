import CommonMutantsFarmingService from '$shared/services/mutants-farming';
import { isDevEnv } from '$shared/utils';

import helperService from '../helper';

class FrontendMutantsFarmingService extends CommonMutantsFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = !isDevEnv() ? 3750000 : 2500000;
}

const farmingMutantsService = new FrontendMutantsFarmingService();

export default farmingMutantsService;
