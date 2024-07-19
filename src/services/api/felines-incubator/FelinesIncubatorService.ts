import CommonFelinesIncubatorService from '$shared/services/felines-incubator';

import helperService from '../helper';

class FrontendFelinesIncubatorService extends CommonFelinesIncubatorService {
    helperService = helperService;
}

export default FrontendFelinesIncubatorService;
