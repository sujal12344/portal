import CommonRebirthTurtleService from '$shared/services/rebirth-turtle/CommonRebirthTurtleService';

import helperService from '../helper';

class FrontendRebirthTurtleService extends CommonRebirthTurtleService {
    helperService = helperService;
}

export default FrontendRebirthTurtleService;
