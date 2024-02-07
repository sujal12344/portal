import CommonReferralService from '$shared/services/referrals';

import helperService from './HelperService';
import ReferralModel, { Referral } from '../models/mongo/referral';

class ReferralService extends CommonReferralService {
    helperService = helperService;

    getReffererByReferral = async (referral: string): Promise<any> =>
        ReferralModel.findOne({ address: referral }).exec();

    insertReferral = (data: Referral) => ReferralModel.create(data);

    getReferralsbyReferrer = (referrer: string): Promise<any> => ReferralModel.find({ referrer }).exec();
}

const referralService = new ReferralService();

export default referralService;
