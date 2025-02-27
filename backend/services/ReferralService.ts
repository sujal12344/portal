import CommonReferralService from '$shared/services/referrals';

import ReferralModel, { Referral } from '../models/mongo/referral';
import helperService from './HelperService';

// TODO: REMOVE ANY

class ReferralService extends CommonReferralService {
    helperService = helperService;

    getReffererByReferral = async (referral: string): Promise<any> =>
        ReferralModel.findOne({ address: referral }).exec();

    insertReferral = (data: Referral) => ReferralModel.create(data);

    getReferralsbyReferrer = (referrer: string): Promise<any> => ReferralModel.find({ referrer }).exec();

    getRankingReferrals = async (): Promise<any> =>
        ReferralModel.aggregate([
            {
                $group: {
                    _id: '$referrer',
                    countEarnings: {
                        $sum: '$earnings',
                    },
                    countTotal: {
                        $sum: 1,
                    },
                },
            },
            {
                $sort: { countEarnings: -1, countTotal: -1 },
            },
            { $limit: 10 },
        ]).exec();
}

const referralService = new ReferralService();

export default referralService;
