import {
    ItemPropsModel,
    ItemsBoosterModel,
    ItemsProps,
    PerchesModel,
    VPerchesModel,
} from '../../../cache-common/models';
import { ItemsBooster } from '../../../cache-common/models/items-booster';
import MergedItemsModel from '../../../cache-common/models/mergedItems';

const itemsRepository = {
    upsertMantleProps: async (
        assetId: string,
        data: { level: number; status: string; owner: string; nft: string; eggInvested: number; nftStatus?: string },
    ): Promise<void> => {
        const excluded = data.nftStatus ? data.nftStatus === 'EXPORTED' : undefined;
        const blacklisted = data.nftStatus === 'BLOCKED';
        await ItemPropsModel.updateOne(
            { assetId },
            { $set: { assetId, type: 'MANTLE', ...data, excluded, nftAssetId: data.nft, blacklisted } },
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

    upsertItemsBooster: async (data: { name: string; value: number }): Promise<void> => {
        await ItemsBoosterModel.updateOne({ name: data.name }, { $set: data }, { upsert: true }).exec();
    },

    getItemBoosterByName: async (name: string): Promise<ItemsBooster | null> => {
        return ItemsBoosterModel.findOne({ name }).exec();
    },

    saveMergedItems: async (
        burned: Array<{ assetId: string; name: string }>,
        created: { assetId: string; name: string },
        mergedAt: Date,
        createdBy: string,
    ): Promise<void> => {
        await MergedItemsModel.updateOne(
            { createdBy, mergedAt },
            { burned, created, createdBy, mergedAt },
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
