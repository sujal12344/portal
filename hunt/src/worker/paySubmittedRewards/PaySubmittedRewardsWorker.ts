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

            const groupedByUserAddress = groupByReceiverAddress(eggs);

            log('Addresses count:', Object.keys(groupedByUserAddress).length);

            const submittedCheats = await cheatsRepository.findSubmittedByAddresses(Object.keys(groupedByUserAddress));

            // Filter cheaters addresses
            submittedCheats.forEach((cheat) => {
                delete groupedByUserAddress[cheat.userAddress];
            });

            log('Filtered addresses count:', Object.keys(groupedByUserAddress).length);

            const totalEggsCount = Object.values(groupedByUserAddress).reduce((acc, eggs) => acc + eggs.length, 0);

            const batches = batchEntries(Object.entries(groupedByUserAddress), BATCH_SIZE);

            batches.forEach((batch) => {
                PayUserSubmittedRewards.add({
                    paymentData: batch,
                    huntEggRewardId: data.huntEggRewardId,
                    totalEggsCount,
                });
            });

            done();
        } catch (error) {
            done(error);
        }
    });

    PayUserSubmittedRewards.process(1, async ({ data }: { data: PayUserSubmittedRewardsData }, done) => {
        try {
            const { paymentData, huntEggRewardId, totalEggsCount } = data;
            const { eggIds, totalAmount, payments } = adaptData(paymentData);

            logJobDetails(payments, eggIds, totalAmount);

            await paymentsService.massTransferSpices(payments);

            await goldenEggRepository.setPaidTrue(eggIds);
            const huntEggReward = await huntEggRewardsRepository.setPaidEggIds(huntEggRewardId, eggIds);

            done(null, {
                eggIds,
                totalAmount,
                totalEggsCount,
                huntEggReward,
            });
        } catch (error) {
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
            await huntEggRewardsRepository.setIsPaid(result.huntEggReward._id);
        }
    });
}
