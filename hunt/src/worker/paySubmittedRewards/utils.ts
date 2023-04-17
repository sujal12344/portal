import huntEggRewardsRepository from '../../repository/hunt-egg-rewards';
import { IGoldenEgg } from '../../config/types';
import loggerService, { SentryLoggingTags } from '../../LoggerService';
import { log } from '../../utils';

export const groupByReceiverAddress = (eggs): { [key: string]: IGoldenEgg[] } =>
    eggs.reduce((acc, egg: IGoldenEgg) => {
        const receiverAddress = egg.reward.receiverAddress;
        if (acc[receiverAddress]) {
            acc[receiverAddress].push(egg);
        } else {
            acc[receiverAddress] = [egg];
        }
        return acc;
    }, {});

export const adaptData = (data) => {
    const eggIds = [];
    let totalAmount = 0;

    const payments = data.map(([address, eggs]) => {
        const amount = eggs.reduce((acc, egg) => {
            eggIds.push(egg._id);
            totalAmount += egg.reward.amount;
            return acc + egg.reward.amount;
        }, 0);
        return {
            address,
            amount,
        };
    });
    return {
        eggIds,
        totalAmount,
        payments,
    };
};

export const logJobDetails = (payments, eggIds, totalAmount) => {
    log('[PAYMENT JOB] Addresses count:', payments.length);
    log('[PAYMENT JOB] Eggs count:', eggIds.length);
    log('[PAYMENT JOB] Total amount:', totalAmount);
};

export const handleError = async (job, error, message) => {
    loggerService.captureException(error, {
        tags: {
            [SentryLoggingTags.PAYMENT_JOB]: true,
        },
        extra: {
            message,
            job,
        },
    });
    await huntEggRewardsRepository.setIsFailed(job.data.huntEggRewardId);
};
