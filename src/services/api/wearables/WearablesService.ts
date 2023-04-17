import CommonWearablesService from '$shared/services/wearables';

import helperService from '../helper';

class FrontendWearablesService extends CommonWearablesService {
    helperService = helperService;
}

export default FrontendWearablesService;
