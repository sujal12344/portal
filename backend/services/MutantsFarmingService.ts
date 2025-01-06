import CommonMutantsFarmingService from '$shared/services/mutants-farming';

import helperService from './HelperService';

class BackendMutantsFarmingService extends CommonMutantsFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = Number(process.env.FARMING_CALCULATION_VALUE);
}

const mutantsFarmingService = new BackendMutantsFarmingService();

export default mutantsFarmingService;
