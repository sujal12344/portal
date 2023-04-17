import CommonAccountBoosterService from '$shared/services/account-boosters';

import helperService from '../helper';

class FrontendAccountBoosterService extends CommonAccountBoosterService {
    helperService = helperService;
}

export default FrontendAccountBoosterService;
