import dayjs from 'dayjs';

import { EHuntEggRewardStatus, IDateParams, IHuntEggReward } from '../config/types';
import { huntEggRewardsModel } from '../database';
import { isReadonly, log } from '../utils';

const huntEggRewardsRepository = {
    async getEggReward(date: string): Promise<IHuntEggReward> {
        return huntEggRewardsModel
            .findOne({ date: new Date(date) })
            .populate('cheats')
            .lean();
    },

    async getEggRewardMonthly({ from, to }: IDateParams): Promise<IHuntEggReward[]> {
        return huntEggRewardsModel
            .find({
                date: {
                    $gte: dayjs(from).startOf('day').toDate(),
                    $lt: dayjs(to).endOf('day').toDate(),
                },
            })
            .lean();
    },

    async pushCheatToEggReward(date: string, cheatId: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await huntEggRewardsModel.updateOne({ date }, { $push: { cheats: cheatId } }, { upsert: true });
    },

    async pullAllCheatByDate({ cheatIds, date }: { cheatIds: string[]; date: string }): Promise<void> {
        if (isReadonly()) {
            return;
        }

        await huntEggRewardsModel.updateOne({ date: dayjs(date).startOf('day') }, { $pullAll: { cheats: cheatIds } });
    },

    async getCheatIdsByDate({ address, date }: { address: string; date: string }): Promise<string[]> {
        return huntEggRewardsModel
            .aggregate([
                //eslint-disable-next-line @typescript-eslint/no-explicit-any
                { $match: { date: new Date(date) as any } },
                {
                    $lookup: {
                        from: 'hunt-cheats',
                        localField: 'cheats',
                        foreignField: '_id',
                        as: 'cheats',
                    },
                },
                { $unwind: { path: '$cheats' } },
                { $replaceRoot: { newRoot: '$cheats' } },
                { $match: { userAddress: address } },
                { $project: { _id: '$_id' } },
            ])
            .exec();
    },

    async upsert({ address, date }: { address: string; date: string }): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await huntEggRewardsModel
            .updateOne(
                { date: new Date(date) },
                {
                    $set: {
                        submittedAdminAddress: address,
                        status: EHuntEggRewardStatus.Submitted,
                    },
                },
                { upsert: true },
            )
            .exec();
    },

    async findOneByDate(date: string): Promise<IHuntEggReward | null> {
        return huntEggRewardsModel
            .findOne({ date: dayjs(date).startOf('day').toDate() })
            .lean()
            .exec();
    },

    async findOneById(id: string) {
        return huntEggRewardsModel.findById(id).lean().exec();
    },

    async findOneByIdWithCheats(id: string) {
        return huntEggRewardsModel.findById(id).populate('cheats').lean().exec();
    },

    async setStatus(id: string, status: EHuntEggRewardStatus): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await huntEggRewardsModel.updateOne({ _id: id }, { $set: { status } }).exec();
    },

    async setIsPaying(id: string): Promise<void> {
        await this.setStatus(id, EHuntEggRewardStatus.Paying);
    },

    async setIsFailed(id: string): Promise<void> {
        await this.setStatus(id, EHuntEggRewardStatus.FailedToPay);
    },

    async setIsPaid(id: string): Promise<void> {
        log('Payment ID: ', id);
        await this.setStatus(id, EHuntEggRewardStatus.Paid);
    },

    async setPaidEggIds(id: string, eggIds: string[]): Promise<IHuntEggReward | undefined> {
        if (isReadonly()) {
            return;
        }

        log('EggIds - Count:', eggIds.length);
        return huntEggRewardsModel
            .findOneAndUpdate({ _id: id }, { $push: { paidEggs: eggIds } }, { returnDocument: 'after' })
            .lean()
            .exec();
    },
};

export default huntEggRewardsRepository;
