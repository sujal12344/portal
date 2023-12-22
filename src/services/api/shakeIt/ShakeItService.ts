import CommonShakeItService from '$shared/services/shakeIt/CommonShakeItService';

import helperService from '../helper';

class FrontendShakeItService extends CommonShakeItService {
    helperService = helperService;
}

export default FrontendShakeItService;
