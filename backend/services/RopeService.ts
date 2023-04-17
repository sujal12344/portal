import CommonRopeService from '$shared/services/rope';

import helperService from './HelperService';

class RopeService extends CommonRopeService {
    protected helperService = helperService;
}

const ropeService = new RopeService();

export default ropeService;
