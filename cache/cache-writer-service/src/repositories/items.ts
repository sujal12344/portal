import { ItemPropsModel, ItemsProps, PerchesModel, VPerchesModel } from '../../../cache-common/models';

const itemsRepository = {
    upsertMantleProps: async (assetId: string, data: { level: number }): Promise<void> => {
        await ItemPropsModel.updateOne(
            { assetId },
            { $set: { assetId, type: 'MANTLE', ...data } },
            { upsert: true },
        ).exec();
    },

    upsertPerchProps: async (data: { owner: string; color: string; available: number }): Promise<void> => {
        await PerchesModel.updateOne({ owner: data.owner, color: data.color }, { $set: data }, { upsert: true }).exec();
    },

    upsertVPerchProps: async (data: { owner: string; color: string; available: number }): Promise<void> => {
        await VPerchesModel.updateOne(
            { owner: data.owner, color: data.color },
            { $set: data },
            { upsert: true },
        ).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await ItemPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await ItemPropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllItemProps: async (): Promise<ItemsProps[]> => {
        return ItemPropsModel.find().exec();
    },
};

export default itemsRepository;
