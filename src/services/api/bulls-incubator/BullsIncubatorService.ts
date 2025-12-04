import CommonBullsIncubatorService from '$shared/services/bulls-incubator';

import helperService from '../helper';

class FrontendBullsIncubatorService extends CommonBullsIncubatorService {
    helperService = helperService;
}

export default FrontendBullsIncubatorService;
