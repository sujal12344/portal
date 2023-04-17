import CommonStakedDuckService from '$shared/services/staked-duck';

import helperService from './HelperService';

class BackendStakedDuckService extends CommonStakedDuckService {
    helperService = helperService;
}

const stakedDuckService = new BackendStakedDuckService();

export default stakedDuckService;
