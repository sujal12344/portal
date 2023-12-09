import { TLocation } from '../config/types';
import { BoostersModel } from '../database';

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
};

export default boostersRepository;
