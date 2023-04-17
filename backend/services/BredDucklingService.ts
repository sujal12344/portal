import CommonBredDucklingService from '$shared/services/bred-duckling';

import helperService from './HelperService';

class BackendBredDucklingService extends CommonBredDucklingService {
    protected helperService = helperService;
}

const bredDucklingService = new BackendBredDucklingService();

export default bredDucklingService;
