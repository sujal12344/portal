import KownReferrersModel from '../database/models/known-referrer';

const knownReferralRepository = {
    getReferrers: async (referrers: { address: string }[]) => {
        const addresses = referrers.map(({ address }) => address);

        const result = await KownReferrersModel.find(
            {
                address: {
                    $in: addresses,
                },
            },
            { address: 1, trustworthy: 1 },
        );

        return result;
    },
};

export default knownReferralRepository;
