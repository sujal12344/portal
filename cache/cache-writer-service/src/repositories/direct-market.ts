import { DirectMarketProductModel, type DirectMarketProduct } from '../../../cache-common/models';

const directMarketRepository = {
    upsertOne: async (data: DirectMarketProduct): Promise<void> => {
        const { name } = data;
        await DirectMarketProductModel.updateOne(
            { name },
            { $set: data, $unset: { isSold: 1 } },
            { upsert: true },
        ).exec();
    },
};

export default directMarketRepository;
