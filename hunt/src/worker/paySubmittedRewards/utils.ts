import loggerService, { SentryLoggingTags } from '../../LoggerService';
import { IGoldenEgg, RewardTypesEnum } from '../../config/types';
import huntEggRewardsRepository from '../../repository/hunt-egg-rewards';
import { log } from '../../utils';

export const groupByReceiverAddress = (eggs): { [key: string]: IGoldenEgg[] } =>
    eggs.reduce((acc, egg: IGoldenEgg) => {
        const receiverAddress = egg.reward?.receiverAddress;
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
    const rentalDucksRewards = {};

    const payments = data.map(([address, eggs]: [string, Array<IGoldenEgg & { _id: string }>]) => {
        const amount = eggs.reduce((acc, egg) => {
            if (egg.reward.type !== RewardTypesEnum.SPICE) {
                return acc;
            }
            if (egg.reward.duckOwnerRewardAmount && egg.reward.duckOwner) {
                const duckOwnerAddress = egg.reward.duckOwner;
                if (rentalDucksRewards[duckOwnerAddress]) {
                    rentalDucksRewards[duckOwnerAddress] =
                        rentalDucksRewards[duckOwnerAddress] + egg.reward.duckOwnerRewardAmount;
                } else {
                    rentalDucksRewards[duckOwnerAddress] = egg.reward.duckOwnerRewardAmount;
                }
            }
            eggIds.push(egg._id);
            totalAmount += egg.reward.amount * egg.reward.multiplier;
            return acc + egg.reward.amount * egg.reward.multiplier;
        }, 0);
        return {
            address,
            amount,
        };
    });
    log('Rental ducks rewards map', rentalDucksRewards);

    payments.forEach((payment) => {
        if (rentalDucksRewards[payment.address]) {
            payment.amount = payment.amount + rentalDucksRewards[payment.address];
            delete rentalDucksRewards[payment.address];
        }
    });

    log('Rental ducks rewards map after mapping', rentalDucksRewards);

    Object.keys(rentalDucksRewards).forEach((address) => {
        payments.push({
            address,
            amount: rentalDucksRewards[address],
        });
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
