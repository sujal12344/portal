import { Types } from 'mongoose';
import type { NftName } from '../../../cache-common/types';
import { type LockedNft, LockedNftsModel, type Nft, NftOwnershipModel, NftsModel } from '../../../cache-common/models';

const nftsRepository = {
    getForCache: (): Promise<Array<{ assetId: nftId; owner: addressId; name: NftName }>> => {
        return NftOwnershipModel.aggregate([
            {
                $lookup: {
                    from: 'nfts',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'nft',
                },
            },
            {
                $unwind: { path: '$nft' },
            },
            {
                $replaceRoot: {
                    newRoot: {
                        assetId: '$assetId',
                        owner: '$owner',
                        name: '$nft.name',
                    } as any,
                },
            },
        ]).exec();
    },
    /*
    getByDapp: async (dapp:string) => {
        return LockedNftsModel.find({
            dApp:dapp
        });
    },
    */
    getTemporaryLocked: async () => {
        return LockedNftsModel.find({
            $or: [{ lockedTill: { $ne: null } }, { unlockedTill: { $ne: null } }],
        }).lean();
    },

    upsertOne: async ({
        assetId,
        issueHeight,
        issuer,
        name,
        type,
        createdAt,
        originTransactionId,
    }: Nft): Promise<void> => {
        await NftsModel.updateOne(
            { assetId },
            {
                $set: {
                    assetId,
                    issueHeight,
                    issuer,
                    name,
                    type,
                    createdAt,
                    originTransactionId,
                },
            },
            { upsert: true },
        ).exec();
    },

    getNftWithEmptyOwner: async (types?: string[]) => {
        if (types) {
            return await NftOwnershipModel.aggregate([
                {
                    $lookup: {
                        from: 'nfts',
                        localField: 'assetId',
                        foreignField: 'assetId',
                        as: 'nfts',
                    },
                },
                {
                    $match: {
                        ownership: '',
                        type: { $in: types },
                    },
                },
            ]).exec();
        }
        return await NftOwnershipModel.find({ owner: '' }).exec();
    },

    getNftsWithoutOwner: async (types: string[]) => {
        return await NftsModel.aggregate([
            {
                $lookup: {
                    from: 'nft-ownerships',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'ownership',
                },
            },
            {
                $match: {
                    ownership: { $size: 0 },
                    type: { $in: types },
                },
            },
        ]).exec();
    },

    removeOwnerFromAllAnimalsNfts: async () => {
        const nftAssets = await NftsModel.find({ type: { $in: ['DUCK', 'TRTL', 'CANI', 'FELI', 'MTNT'] } }).select(
            'assetId',
        );
        const assetIds = nftAssets.map((nft) => nft.assetId);

        if (assetIds.length > 0) {
            await NftOwnershipModel.deleteMany({ assetId: { $in: assetIds } }).exec();
        }
    },

    setOwner: async (assetId: string, owner: string): Promise<void> => {
        await NftOwnershipModel.updateOne({ assetId }, { $set: { owner } }, { upsert: true }).exec();
    },

    lock: ({ assetId, lockedTill, unlockedTill, dApp }: LockedNft) => {
        return LockedNftsModel.updateOne(
            { assetId, dApp },
            { $set: { assetId, dApp, lockedTill, unlockedTill } },
            { upsert: true },
        ).exec();
    },

    unlock: async ({ assetId, dApps = [], until }: { assetId: string; dApps?: string[]; until?: number }) => {
        const filter = dApps.length === 0 ? { assetId } : { assetId, dApp: { $in: dApps } };

        if (until) {
            return LockedNftsModel.updateMany(filter, { $unset: { dApp: true }, $set: { unlockedTill: until } }).exec();
        }
        return LockedNftsModel.deleteMany(filter).exec();
    },

    removeLock: async ({ _id }: { _id: Types.ObjectId }) => {
        return LockedNftsModel.deleteOne({ _id }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await NftOwnershipModel.updateOne({ assetId }, { $set: { owner: '' } }).exec();
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await NftsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllNftProps: async (filter): Promise<Nft[]> => {
        return NftsModel.find(filter).exec();
    },

    addCleaningCheck: async (assetIds: string[]): Promise<void> => {
        await NftsModel.updateMany({ assetId: { $in: assetIds } }, { $set: { cleaningCheckDate: new Date() } }).exec();
    },

    getNftByAssetId: async (assetId: string): Promise<Nft> => {
        return NftsModel.findOne({ assetId }).exec();
    },
};

export default nftsRepository;
