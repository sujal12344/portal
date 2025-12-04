import CommonBullsIncubatorService from '$shared/services/bulls-incubator';

import helperService from './HelperService';

class BackendBullsIncubatorService extends CommonBullsIncubatorService {
    protected helperService = helperService;
}

const BullsIncubatorService = new BackendBullsIncubatorService();

export default BullsIncubatorService;
