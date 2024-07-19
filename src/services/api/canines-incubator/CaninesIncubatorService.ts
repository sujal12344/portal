import CommonCaninesIncubatorService from '$shared/services/canines-incubator';

import helperService from '../helper';

class FrontendCaninesIncubatorService extends CommonCaninesIncubatorService {
    helperService = helperService;
}

export default FrontendCaninesIncubatorService;
