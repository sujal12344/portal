import CommonVeggFarmingService from '$shared/services/vegg-farming';

import helperService from './HelperService';

class BackendVeggFarmingService extends CommonVeggFarmingService {
    protected helperService = helperService;
}

const veggFarmingService = new BackendVeggFarmingService();

export default veggFarmingService;
