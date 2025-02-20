import CommonEaglesIncubatorService from '$shared/services/eagles-incubator';

import helperService from '../helper';

class FrontendEaglesIncubatorService extends CommonEaglesIncubatorService {
    helperService = helperService;
}

export default FrontendEaglesIncubatorService;
