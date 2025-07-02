import { CanineConnectionModel, CaninePropsModel, NftsModel } from '../../../cache-common/models';
import { AnimalProps } from '../../../cache-common/models/animal-props';
import { LocalCacheAnimal } from '../types';

const caninesRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        if (assetId) {
            const canine = await CaninePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
            return canine?.issueNumber ?? 0;
        }
        const canine = await CaninePropsModel.findOne().lean().sort({ issueNumber: -1 }).exec();
        return canine?.issueNumber ?? 0;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'CANI', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'canine-props',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'props',
                },
            },
            { $unwind: { path: '$props', preserveNullAndEmptyArrays: true } },
            { $sort: { 'props.issueNumber': -1 } },
            {
                $project: {
                    assetId: 1,
                    issueHeight: 1,
                    issuer: 1,
                    name: 1,
                    createdAt: 1,
                    color: '$props.color',
                    generation: '$props.generation',
                    genesTemplate: '$props.genesTemplate',
                    issueNumber: '$props.issueNumber',
                    parents: '$props.parents',
                },
            },
        ]).exec();
    },

    getOneAnimal: async (assetId?: string) => {
        if (assetId) {
            return await CaninePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
        }
        return null;
    },

    addAchievements: async (assetId, achievements: string[], insert = false): Promise<void> => {
        if (insert) {
            await CaninePropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await CaninePropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await CaninePropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await CaninePropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await CanineConnectionModel.updateOne(
            { animalId: connection.animalId, assetId: connection.assetId },
            { $set: connection },
            { upsert: true },
        ).exec();
    },

    upsertProps: async ({
        assetId,
        generation,
        color,
        genesTemplate,
        genotype,
        offspring = undefined,
        excluded = false,
        issueNumber,
        achievements = [],
        parents = [],
        canBreed,
    }: { assetId: string } & Partial<AnimalProps>): Promise<void> => {
        await CaninePropsModel.updateOne(
            { assetId },
            {
                $set: {
                    genotype,
                    generation,
                    color,
                    genesTemplate,
                    offspring,
                    excluded,
                    issueNumber,
                    achievements,
                    parents,
                    canBreed,
                },
            },
            { upsert: true },
        ).exec();
    },

    processAnimalProps: async ({
        assetId,
        color,
        genotype,
        generation,
        genesTemplate,
        issueNumber,
    }: { assetId: string } & Partial<AnimalProps>): Promise<void> => {
        await CaninePropsModel.updateOne(
            { assetId },
            {
                $set: {
                    assetId,
                    color,
                    genotype,
                    generation,
                    genesTemplate,
                    issueNumber,
                },
            },
            { upsert: true },
        ).exec();
    },

    setParentingRelations: async (assetId: string, offspring: string): Promise<void> => {
        await CaninePropsModel.updateOne(
            { assetId },
            { $set: { offspring, canBreed: false } },
            { upsert: true },
        ).exec();
        await CaninePropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await CaninePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return CanineConnectionModel.deleteMany({ canineId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return CanineConnectionModel.findOne({ duckId: animalId, type }).exec();
    },

    updateProductivity: async (data: Array<{ genotype: string; productivity: number }> = []) => {
        if (data.length === 0) {
            return;
        }

        const updateParams = data.map(({ genotype, productivity }) => ({
            updateMany: {
                filter: { genotype },
                update: { $set: { productivity } },
            },
        }));

        await CaninePropsModel.bulkWrite(updateParams);
    },

    upsertCanBreed: async (assetId: string, canBreed): Promise<void> => {
        await CaninePropsModel.updateOne({ assetId }, { $set: { canBreed } }, { upsert: true }).exec();
    },

    updateOffspring: async (
        parent1: string,
        parent2: string,
        offspring: string,
        parents: string[],
        canBreed?: boolean,
    ): Promise<void> => {
        const updateFields: { offspring: string; canBreed?: boolean } = { offspring };
        if (canBreed !== undefined) {
            updateFields.canBreed = canBreed;
        }
        await CaninePropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: updateFields }).exec();
        await CaninePropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    updateMutantOffspring: async (offspring: string, parent: string): Promise<void> => {
        await CaninePropsModel.updateOne(
            { assetId: parent },
            { $set: { offspring: offspring, canBreed: false } },
        ).exec();
    },

    getNoParents: async (): Promise<AnimalProps[]> => {
        const canines = await CaninePropsModel.find({
            $or: [
                { offspring: null, generation: { $nin: ['O', 'J'] } },
                { offspring: { $exists: false }, generation: { $nin: ['O', 'J'] } },
                { parents: { $size: 0 }, generation: { $nin: ['G', 'J'] } },
                { parents: { $exists: false }, generation: { $nin: ['G', 'J'] } },
            ],
        }).exec();
        return canines;
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await CaninePropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllCaninesProps: async (filter = {}): Promise<AnimalProps[]> => {
        return CaninePropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string; farmingPower: number }[]> => {
        return CaninePropsModel.aggregate([
            {
                $lookup: {
                    from: 'locked-nfts',
                    localField: 'assetId',
                    foreignField: 'assetId',
                    as: 'locks',
                },
            },
            {
                $match: {
                    'locks.dApp': dApp,
                },
            },
            {
                $project: {
                    assetId: 1,
                    farmingPower: 1,
                },
            },
        ]).exec();
    },

    addCleaningCheck: async (assetIds: string[]): Promise<void> => {
        await CaninePropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    updateIssueNumber: async (
        canines: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = canines.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        const updates = await CaninePropsModel.bulkWrite(bulkOperations);
        return updates.isOk();
    },

    updateExcluded: async (assetId: string) => {
        return await CaninePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await CaninePropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocProps = await CaninePropsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocProps = await CaninePropsModel.findOne({ assetId: newAssetId }).exec();
        const blacklistedDocConnection = await CanineConnectionModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocConnection = await CanineConnectionModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocProps && newAssetDocProps) {
            await CaninePropsModel.deleteOne({ assetId: newAssetId }).exec();
        }
        if (blacklistedDocConnection && newAssetDocConnection) {
            await CanineConnectionModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await Promise.all([
            CaninePropsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
            CanineConnectionModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
        ]);
    },

    addFarmingPower: async (assetId: string, farmingPower: number): Promise<void> => {
        await CaninePropsModel.updateOne({ assetId }, { $set: { farmingPower } }, { upsert: true }).exec();
    },

    removeFarmingPower: async (assetId: string): Promise<void> => {
        await CaninePropsModel.updateOne({ assetId }, { $unset: { farmingPower: null } }).exec();
    },
};

export default caninesRepository;
