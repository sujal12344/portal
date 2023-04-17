import CommonAccountBoosterService from '$shared/services/account-boosters';

import helperService from './HelperService';

class BackendAccountBoosterService extends CommonAccountBoosterService {
    helperService = helperService;
}

const accountBoosterService = new BackendAccountBoosterService();

export default accountBoosterService;
