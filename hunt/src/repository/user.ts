import type { IUser, SkillId, ISocialNetwork } from '../config/types';
import { UserModel, goldenEggModel } from '../database';
import { formatValidationError } from '../domain/error';
import { isReadonly } from '../utils';

const userRepository = {
    async getAll(): Promise<IUser[]> {
        return UserModel.find({}).lean().exec();
    },

    async updateQuantityOfEggs(address: string, quantityOfEggs: number): Promise<void> {
        await UserModel.updateMany({ address }, { $set: { quantityOfEggs } });
    },

    async findUser(address: string): Promise<IUser> {
        return UserModel.findOne({ address }).lean().exec();
    },

    async getExperience(address: string): Promise<number> {
        return goldenEggModel
            .countDocuments({ 'opened': true, 'reward.paid': true, 'openedByUserAddress': address, 'blockedAt': null })
            .exec();
    },

    async createAppUser(address: string, deviceId: string): Promise<IUser | undefined> {
        if (isReadonly()) {
            return;
        }
        return UserModel.findOneAndUpdate(
            { address },
            { $set: { address }, $addToSet: { deviceIds: deviceId } },
            { upsert: true, setDefaultsOnInsert: true },
        )
            .lean()
            .exec();
    },

    async resetSkills(address: string, resetTimes: number): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await UserModel.updateOne(
            { address },
            { $set: { activatedSkills: [], address, resetTimes } },
            { upsert: true, setDefaultsOnInsert: true },
        )
            .lean()
            .exec();
    },

    async updateLevel(address: string, level: number): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await UserModel.updateOne(
            { address },
            { $set: { address, level } },
            { upsert: true, setDefaultsOnInsert: true },
        )
            .lean()
            .exec();
    },

    async activateSkill(address: string, skillId: SkillId): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await UserModel.findOneAndUpdate(
            { address },
            { $addToSet: { activatedSkills: skillId }, $set: { address } },
            { upsert: true, setDefaultsOnInsert: true },
        )
            .lean()
            .exec();
    },

    async setGestureToVerify(address: string, gesture: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await UserModel.updateOne(
            { address },
            {
                $set: {
                    gestureToVerify: {
                        createdAt: new Date(),
                        gesture,
                    },
                },
            },
            { upsert: true },
        )
            .lean()
            .exec();
    },

    async setGestureToVerified(address: string, gesture: string): Promise<void> {
        if (isReadonly()) {
            return;
        }
        await UserModel.updateOne(
            { address },
            {
                $set: {
                    gestureToVerify: null,
                    livenessVerification: {
                        lastVerifiedAt: new Date(),
                        gesture,
                    },
                },
            },
        )
            .lean()
            .exec();
    },

    async addSocialNetwork(address: string, socialNetwork: ISocialNetwork): Promise<ISocialNetwork[] | undefined> {
        if (isReadonly()) {
            return;
        }
        try {
            const { socials } = await UserModel.findOneAndUpdate(
                { address },
                { $set: { address } },
                { upsert: true, setDefaultsOnInsert: true },
            )
                .lean()
                .exec();
            const index = socials.findIndex(({ type }) => socialNetwork.type === type);

            if (index >= 0) {
                socials[index] = socialNetwork;
            } else {
                socials.push(socialNetwork);
            }
            await UserModel.updateOne({ address }, { $set: { socials } }).exec();

            return socials;
        } catch (e) {
            throw formatValidationError(e);
        }
    },
};

export default userRepository;
