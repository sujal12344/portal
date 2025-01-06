import CommonMutantsFarmingService from '$shared/services/mutants-farming';

import helperService from '../helper';

class FrontendMutantsFarmingService extends CommonMutantsFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = import.meta.env.VITE_FARMING_CALCULATION_VALUE;
}

const farmingMutantsService = new FrontendMutantsFarmingService();

export default farmingMutantsService;
