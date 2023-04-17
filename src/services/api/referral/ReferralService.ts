import CommonReferralService from '$shared/services/referrals';

import helperService from '../helper';

class FrontendReferralService extends CommonReferralService {
    helperService = helperService;
}

export default FrontendReferralService;
