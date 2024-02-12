import { PayDailySubmittedRewards, PayUserSubmittedRewards } from './PaySubmittedRewardsWorkerQueue';
import { paymentsService } from '../../payments/PaymentsService';
import huntEggRewardsRepository from '../../repository/hunt-egg-rewards';
import goldenEggRepository from '../../repository/golden-eggs';
import cheatsRepository from '../../repository/cheats';
import { EHuntEggRewardStatus } from '../../config/types';
import { batchEntries } from '../../utils';
import dayjs from 'dayjs';
import { adaptData, groupByReceiverAddress, handleError, logJobDetails } from './utils';
import { PayUserSubmittedRewardsData } from './types';
import { log } from '../../utils';
import referralRepository from '../../repository/referral';
import knownReferralRepository from '../../repository/known-referrer';

const BATCH_SIZE = 100;

export default async function SyncRopedEggsWorker(): Promise<void> {
    PayDailySubmittedRewards.process(1, async ({ data }, done) => {
        try {
            const huntEggReward = await huntEggRewardsRepository.findOneByIdWithCheats(data.huntEggRewardId);
            if (huntEggReward.status !== EHuntEggRewardStatus.Paying) {
                done(new Error('Invalid status'));
                return;
            }

            const eggs = await goldenEggRepository.getOpenedForPaymentJob({
                from: dayjs(huntEggReward.date).format('YYYY-MM-DD'),
                to: dayjs(huntEggReward.date).add(1, 'day').format('YYYY-MM-DD'),
            });

            if (eggs.length === 0) {
                await huntEggRewardsRepository.setIsPaid(data.huntEggRewardId);
            }

            const referral = await referralRepository.groupedByReferrerAddressWithValue(eggs);

            const knownReferral = await knownReferralRepository.getReferrers(referral);

            const groupedByReferrerAddressWithValue = referral.filter((ref) => {
                const known = knownReferral.find((known) => known.address === ref.address);
                if (known && known.trustworthy === false) {
                    return false;
                }
                return true;
            });

            log('Payment Referrer:', groupedByReferrerAddressWithValue);

            const groupedByUserAddress = groupByReceiverAddress(eggs);

            log('Addresses count:', Object.keys(groupedByUserAddress).length);

            const submittedCheats = await cheatsRepository.findSubmittedByAddresses(Object.keys(groupedByUserAddress));

            // Filter cheaters addresses
            submittedCheats.forEach((cheat) => {
                delete groupedByUserAddress[cheat.userAddress];
            });

            log('Filtered addresses count:', Object.keys(groupedByUserAddress).length);

            const totalEggsCount = Object.values(groupedByUserAddress).reduce((acc, eggs) => acc + eggs.length, 0);

            const paymentsAddress = [];
            const eggIds = [];
            let totalAmount = 0;

            const payment = adaptData(Object.entries(groupedByUserAddress));
            paymentsAddress.push(...payment.payments);
            eggIds.push(...payment.eggIds);
            totalAmount += payment.totalAmount;

            const payments = [...paymentsAddress, ...groupedByReferrerAddressWithValue.flat()];

            log('Total payments:', payments.length);

            // Split the payments, eggsIds, and totalAmount into batches
            const paymentBatches = batchEntries(payments, BATCH_SIZE);
            const eggIdBatches = batchEntries(eggIds, BATCH_SIZE);
            const groupedByReferrerAddress = batchEntries(groupedByReferrerAddressWithValue, BATCH_SIZE);

            log('Total EGG batches:', eggIdBatches.length);

            log('Total Payments batches:', paymentBatches.length);
            console;
            let count = 0;

            const maxBatchSize =
                Math.max(payments?.length, eggIds?.length, groupedByReferrerAddressWithValue?.length) || 10;

            // Add each batch to the PayUserSubmittedRewards queue
            for (let i = 0; i < maxBatchSize; i++) {
                PayUserSubmittedRewards.add({
                    payments: paymentBatches[i] || [],
                    eggIds: eggIdBatches[i] || [],
                    huntEggRewardId: data.huntEggRewardId,
                    totalEggsCount,
                    groupedByReferrerAddress: groupedByReferrerAddress[i] || [],
                });
                count += 1;
            }

            done();
        } catch (error) {
            log('Error PayDailySubmittedRewards:', error);
            done(error);
        }
    });

    PayUserSubmittedRewards.process(1, async ({ data }: { data: PayUserSubmittedRewardsData }, done) => {
        try {
            const { payments, eggIds, huntEggRewardId, totalEggsCount, groupedByReferrerAddress } = data;

            if (payments?.length && payments?.length !== 0) {
                const totalAmount = payments.reduce((acc, payment) => acc + payment.amount, 0);
                logJobDetails(payments, eggIds, totalAmount);

                await paymentsService.massTransferSpices(payments);
            }

            await goldenEggRepository.setPaidTrue(eggIds);
            const huntEggReward = await huntEggRewardsRepository.setPaidEggIds(huntEggRewardId, eggIds);

            done(null, {
                eggIds,
                totalEggsCount,
                huntEggReward,
                huntEggRewardId,
                groupedByReferrerAddress,
            });
        } catch (error) {
            log('Error Process PayDailySubmittedRewards:', error);
            done(error, data);
        }
    });

    PayDailySubmittedRewards.on('failed', async (job, error) => {
        handleError(job, error, '[PayDailySubmittedRewards]: failed');
    });

    PayUserSubmittedRewards.on('failed', async (job, error) => {
        handleError(job, error, '[PayDailySubmittedRewards]: failed');
    });

    PayUserSubmittedRewards.on('completed', async (job, result) => {
        if ((result.huntEggReward?.paidEggs.length ?? 0) >= result.totalEggsCount) {
            await huntEggRewardsRepository.setIsPaid(
                result.huntEggReward.__id ? result.huntEggReward.__id : result.huntEggRewardId,
            );
            if (result.groupedByReferrerAddress?.length) {
                await referralRepository.updateReferrerEarningsValue(result.groupedByReferrerAddress);
            }
        }
    });
}
