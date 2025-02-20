import CommonMutantsFarmingService from '$shared/services/mutants-farming';

import helperService from './HelperService';

class BackendMutantsFarmingService extends CommonMutantsFarmingService {
    protected helperService = helperService;

    FARMING_CALCULATION_VALUE = process.env.NODE_ENV === 'production' ? 3750000 : 2500000;
}

const mutantsFarmingService = new BackendMutantsFarmingService();

export default mutantsFarmingService;
