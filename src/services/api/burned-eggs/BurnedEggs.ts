import CommomnBurnedEggsService from '$shared/services/burn/CommonBurnedEggsService';

import helperService from '../helper';

class FrontendBurnedEggsService extends CommomnBurnedEggsService {
    protected helperService = helperService;
}

export default FrontendBurnedEggsService;
