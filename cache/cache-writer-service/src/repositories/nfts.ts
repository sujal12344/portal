import { Types } from 'mongoose';
import { LockedNftsModel, NftOwnershipModel, NftsModel, type LockedNft, type Nft } from '../../../cache-common/models';
import BlacklistedNftsModel, { BlacklistedNft } from '../../../cache-common/models/blacklisted-nfts';
import { AnimalPrefixes, type NftName } from '../../../cache-common/types';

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

    getNftsWithWrongOwner: async (owners: string[], type: string = '', names: string[] = []) => {
        return await NftOwnershipModel.aggregate([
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
                $match: {
                    ...(owners.length > 0 && { owner: { $in: owners } }),
                    ...(type && { 'nft.type': type }),
                    ...(names.length > 0 && { 'nft.name': { $in: names } }),
                },
            },
        ]).exec();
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

    getNftsWithNoProps: async () => {
        return NftsModel.aggregate([
            {
                $match: {
                    type: { $in: Object.values(AnimalPrefixes) },
                },
            },
            {
                $lookup: {
                    from: 'duck-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'duckMatch',
                },
            },
            {
                $lookup: {
                    from: 'turtle-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'turtleMatch',
                },
            },
            {
                $lookup: {
                    from: 'canine-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'canineMatch',
                },
            },
            {
                $lookup: {
                    from: 'feline-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'felineMatch',
                },
            },
            {
                $lookup: {
                    from: 'mutant-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'mutantMatch',
                },
            },
            {
                $lookup: {
                    from: 'eagle-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'eagleMatch',
                },
            },
            {
                $match: {
                    $expr: {
                        $and: [
                            { $eq: [{ $size: '$duckMatch' }, 0] },
                            { $eq: [{ $size: '$turtleMatch' }, 0] },
                            { $eq: [{ $size: '$canineMatch' }, 0] },
                            { $eq: [{ $size: '$felineMatch' }, 0] },
                            { $eq: [{ $size: '$mutantMatch' }, 0] },
                            { $eq: [{ $size: '$eagleMatch' }, 0] },
                        ],
                    },
                },
            },
            {
                $project: {
                    duckMatch: 0,
                    turtleMatch: 0,
                    canineMatch: 0,
                    felineMatch: 0,
                    mutantMatch: 0,
                    eagleMatch: 0,
                },
            },
        ]).exec();
    },
};

export default nftsRepository;
