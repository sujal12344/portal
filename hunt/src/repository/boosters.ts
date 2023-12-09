import dayjs from 'dayjs';
import { TLocation } from '../config/types';
import { BoostersModel } from '../database';
import { BoosterTypeEnum } from '../types/boosters';

export const boostersRepository = {
    async activateBooster({ boosterId, location }: { boosterId: string; location: TLocation }) {
        await BoostersModel.updateOne(
            { assetId: boosterId },
            {
                $set: {
                    activateLocation: location,
                    activatedAt: new Date(),
                },
            },
        ).exec();
    },

    async getActiveGingerbread({ owner }: { owner: string }) {
        return BoostersModel.find({
            owner,
            name: BoosterTypeEnum.Gingerbread,
            activatedAt: { $gte: dayjs().subtract(6, 'h') },
        }).exec();
    },
};

export default boostersRepository;
