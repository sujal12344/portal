import CommonFelinesFarmingService from '$shared/services/felines-farming/CommonFelinesFarmingService';

import helperService from '../helper';

class FrontendFelinesFarmingService extends CommonFelinesFarmingService {
    protected helperService = helperService;
}

export default FrontendFelinesFarmingService;
