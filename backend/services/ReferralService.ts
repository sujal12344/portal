import CommonReferralService from '$shared/services/referrals';

import helperService from './HelperService';

class ReferralService extends CommonReferralService {
    helperService = helperService;
}

const referralService = new ReferralService();

export default referralService;
