import type { Types } from 'mongoose';

import type { CheatReasonsEnum, ICheat, TUserLocation } from '../config/types';
import { cheatModel } from '../database';
import { isReadonly } from '../utils';

const cheatsRepository = {
    async create(cheats: ICheat | ICheat[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await cheatModel.create(cheats);
    },

    async createFromLocation(
        userLocation: TUserLocation | { address: string; deviceId: string },
        reason: CheatReasonsEnum,
    ): Promise<{ _id: Types.ObjectId } | undefined> {
        if (isReadonly()) {
            return;
        }
        return cheatModel.create({
            userAddress: userLocation.address,
            deviceId: userLocation.deviceId,
            reason,
            meta: userLocation,
        });
    },

    async banUser(user: { address?: string; deviceId?: string }, reason: CheatReasonsEnum): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await cheatModel.create({
            userAddress: user.address,
            deviceId: user.deviceId,
            reason,
            meta: user,
            submitted: true,
        });
    },

    async deleteManyByIds(cheatIds: string[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await cheatModel.deleteMany({ _id: { $in: cheatIds } }).exec();
    },

    async setSubmitted(cheatIds: string[]): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await cheatModel.updateMany({ _id: { $in: cheatIds } }, { $set: { submitted: true } }).exec();
    },

    async isAddressSubmittedCheater(address): Promise<boolean> {
        const exists = await cheatModel
            .exists({
                userAddress: address,
                submitted: true,
            })
            .lean()
            .exec();

        return !!exists;
    },

    async findSubmittedByAddresses(addresses: string[]): Promise<ICheat[]> {
        return cheatModel
            .find({
                userAddress: { $in: addresses },
                submitted: true,
            })
            .lean()
            .exec();
    },

    async getSubmittedCheatByAddress(address: string): Promise<ICheat | null> {
        return cheatModel
            .findOne({
                userAddress: address,
                submitted: true,
            })
            .lean()
            .exec();
    },

    async findByAddressCount(address: string): Promise<number> {
        return cheatModel.count({ userAddress: address }).lean().exec();
    },

    async removeSubmittedCheats(address: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await cheatModel.updateMany({ userAddress: address }, { $set: { submitted: false } }).exec();
    },
};

export default cheatsRepository;
