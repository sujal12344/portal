import CommonIncubatorService from '$shared/services/incubator';

import helperService from '../helper';

class FrontendIncubatorService extends CommonIncubatorService {
    helperService = helperService;
}

export default FrontendIncubatorService;
