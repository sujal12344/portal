import CommonIncubatorService from '$shared/services/incubator';

import helperService from './HelperService';

class BackendIncubatorService extends CommonIncubatorService {
    protected helperService = helperService;
}

const incubatorService = new BackendIncubatorService();

export default incubatorService;
