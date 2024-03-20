import { type RentalDucks, RentalDucksModel } from '../../../cache-common/models';
import { RentalDuckStatus } from '../../../cache-common/models/rental-ducks';

const rentalDucksRepository = {
    lockForRent: ({
        duckId,
        issueHeight,
        lockDuration,
        lockedAt,
        putForRentTxId,
        owner,
        rewardRatio,
        // Hunt parameters
        eggProduction,
        totalCapacity,
        dailyLimit,
        huntPower,
    }: Partial<RentalDucks>) => {
        return RentalDucksModel.updateOne(
            { duckId },
            {
                $set: {
                    duckId,
                    issueHeight,
                    lockDuration,
                    lockedAt,
                    putForRentTxId,
                    owner,
                    rewardRatio,
                    // Hunt parameters
                    eggProduction,
                    totalCapacity,
                    dailyLimit,
                    huntPower,
                    status: RentalDuckStatus.IDLE,
                },
            },
            { upsert: true },
        ).exec();
    },
    setDuckStatusAsRent: ({ duckId, rentedBy, rentedAt, deposit }: Partial<RentalDucks>) => {
        return RentalDucksModel.updateOne(
            { duckId },
            {
                $set: {
                    duckId,
                    status: RentalDuckStatus.RENTED,
                    rentedBy,
                    rentedAt,
                    deposit,
                },
            },
            { upsert: true },
        ).exec();
    },

    unlockFromRent: ({ duckId }: Partial<RentalDucks>) => {
        return RentalDucksModel.deleteOne({ duckId }).exec();
    },

    sendDuckBack: ({ duckId }: Partial<RentalDucks>) => {
        return RentalDucksModel.updateOne(
            { duckId },
            {
                $set: {
                    duckId,
                    status: RentalDuckStatus.IDLE,
                    rentedBy: null,
                    rentedAt: null,
                    deposit: null,
                },
            },
            { upsert: true },
        ).exec();
    },
};

export default rentalDucksRepository;
