import CommonReferralService from '$shared/services/referrals';

import helperService from './HelperService';
import ReferralModel, { Referral } from '../models/mongo/referral';

class ReferralService extends CommonReferralService {
    helperService = helperService;

    getReffererByReferral = (referral: string) => {
        return ReferralModel.findOne({ address: referral });
    };

    insertReferral = (data: Referral) => {
        return ReferralModel.create(data);
    };
}

const referralService = new ReferralService();

export default referralService;
