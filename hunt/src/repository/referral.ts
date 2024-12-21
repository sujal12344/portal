import { IGoldenEgg, IReferral } from '../config/types';
import ReferralModel from '../database/models/referral';
import { IReferrerWithId } from '../worker/paySubmittedRewards/types';

const referralRepository = {
    updateTheEarningsValueOfAllReferrers: async (eggs: IGoldenEgg[]): Promise<void> => {
        if (!eggs || !eggs?.length) return;

        const bulkUpdate = eggs.map((update) => ({
            updateOne: {
                filter: { address: update.openedByUserAddress },
                update: {
                    $inc: { earnings: update.reward.referrerRewardAmount },
                    $set: { lastEarnings: update.reward.referrerRewardAmount },
                },
            },
        }));

        await ReferralModel.bulkWrite(bulkUpdate);
    },

    updateReferrerEarningsValue: async (referrers: IReferrerWithId[]): Promise<void> => {
        if (!referrers || !referrers.length) return;

        const bulkOperations = referrers.map((ref) => {
            return {
                updateOne: {
                    filter: { referrer: ref.address, address: ref.referred },
                    update: {
                        $inc: { earnings: ref.amount },
                        $set: { lastEarnings: ref.amount },
                    },
                },
            };
        });

        await ReferralModel.bulkWrite(bulkOperations);
    },

    //eslint-disable-next-line @typescript-eslint/no-explicit-any
    groupedByReferrerAddressWithValue: async (eggs: IGoldenEgg[]): Promise<any[]> => {
        if (!eggs || !eggs.length) return [];

        const addresses = eggs.reduce((accumulator, egg) => {
            if (egg?.referrerAddress && egg?.reward?.referrerRewardAmount) {
                const {
                    referrerAddress,
                    reward: { referrerRewardAmount },
                } = egg;

                const existingAddress = accumulator.find((item) => item.address === referrerAddress);

                if (existingAddress) {
                    existingAddress.amount += referrerRewardAmount;
                } else {
                    accumulator.push({
                        address: referrerAddress,
                        amount: referrerRewardAmount,
                        referred: egg.reward?.receiverAddress || egg.openedByUserAddress,
                    });
                }
            }

            return accumulator;
        }, []);

        if (!addresses.length) return addresses;

        const referrers = await ReferralModel.find(
            { address: { $in: addresses.map((a) => a.address) } },
            { address: 1, referrer: 1 },
        ).exec();

        if (!referrers || !referrers.length) return addresses;

        const result = referrers.reduce((accumulator, referrer) => {
            const found = addresses.find((a) => a.address === referrer.address);

            if (found) {
                const amount = found.amount;
                const referenceValue = amount * 0.05;
                const calculeAmount = amount - referenceValue;
                found.amount = Math.floor(calculeAmount);
                accumulator.push({
                    referred: referrer.address,
                    address: referrer.referrer,
                    amount: Math.floor(referenceValue),
                });
            }

            return accumulator;
        }, addresses);

        return result;
    },

    getReffererByReferral: async (address: string): Promise<IReferral> => {
        return ReferralModel.findOne({ address }, { referrer: 1, address: 1 }).lean();
    },

    getReferrers: async (userAddress: { userAddress: string }[]): Promise<IReferral[]> => {
        const address = userAddress.map(({ userAddress }) => userAddress);

        return ReferralModel.find({ address: { $in: address } }, { referrer: 1, address: 1 });
    },
};

export default referralRepository;
