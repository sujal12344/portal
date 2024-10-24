import { Types } from 'mongoose';
import type { NftName } from '../../../cache-common/types';
import { type LockedNft, LockedNftsModel, type Nft, NftOwnershipModel, NftsModel } from '../../../cache-common/models';
import BlacklistedNftsModel, { BlacklistedNft } from '../../../cache-common/models/blacklisted-nfts';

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

    setBlacklisted: async (blacklistedId: string, newNftAssetId: string): Promise<void> => {
        BlacklistedNftsModel.updateOne(
            { assetId: blacklistedId },
            {
                $set: {
                    assetId: blacklistedId,
                    newNftAssetId,
                },
            },
        );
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
                        'owner': '',
                        'nfts.type': { $in: types },
                    },
                },
                {
                    $unwind: '$nfts', // Certifica-se de que o filtro 'nfts.type' funcione corretamente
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

    getBlacklistedById: async (assetId: string): Promise<BlacklistedNft> => {
        return BlacklistedNftsModel.findOne({ assetId }).exec();
    },

    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocNft = await NftsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocNft = await NftsModel.findOne({ assetId: newAssetId }).exec();

        const blacklistedDocOwnership = await NftOwnershipModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocOwnership = await NftOwnershipModel.findOne({ assetId: newAssetId }).exec();

        const blacklistedDocLocked = await LockedNftsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocLocked = await LockedNftsModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocNft && newAssetDocNft) {
            await NftsModel.deleteOne({ assetId: newAssetId }).exec();
        }

        if (blacklistedDocOwnership && newAssetDocOwnership) {
            await NftOwnershipModel.deleteOne({ assetId: newAssetId }).exec();
        }

        if (blacklistedDocLocked && newAssetDocLocked) {
            await LockedNftsModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await NftsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec();
        await NftOwnershipModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec();
        await LockedNftsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec();
    },
};

export default nftsRepository;
