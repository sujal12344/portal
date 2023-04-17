import CommonStakedDuckService from '$shared/services/staked-duck';

import helperService from '../helper';

class FrontendStakedDuckService extends CommonStakedDuckService {
    helperService = helperService;
}

export default FrontendStakedDuckService;
