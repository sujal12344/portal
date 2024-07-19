import CommonCaninesIncubatorService from '$shared/services/canines-incubator';

import helperService from './HelperService';

class BackendCaninesIncubatorService extends CommonCaninesIncubatorService {
    protected helperService = helperService;
}

const CaninesIncubatorService = new BackendCaninesIncubatorService();

export default CaninesIncubatorService;
