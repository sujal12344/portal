import CommonFelinesIncubatorService from '$shared/services/felines-incubator';

import helperService from './HelperService';

class BackendFelinesIncubatorService extends CommonFelinesIncubatorService {
    protected helperService = helperService;
}

const FelinesIncubatorService = new BackendFelinesIncubatorService();

export default FelinesIncubatorService;
