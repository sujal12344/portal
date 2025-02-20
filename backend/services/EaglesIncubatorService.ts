import CommonEaglesIncubatorService from '$shared/services/eagles-incubator';

import helperService from './HelperService';

class BackendEaglesIncubatorService extends CommonEaglesIncubatorService {
    protected helperService = helperService;
}

const EaglesIncubatorService = new BackendEaglesIncubatorService();

export default EaglesIncubatorService;
