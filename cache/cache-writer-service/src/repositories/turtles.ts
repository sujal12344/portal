import {
    CaninePropsModel,
    NftsModel,
    TurtleConnectionModel,
    TurtlePropsModel,
    type TurtleProps,
} from '../../../cache-common/models';
import type { LocalCacheAnimal } from '../types';

const turtlesRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        if (assetId) {
            const turtle = await TurtlePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
            return turtle?.issueNumber ?? 0;
        }
        const turtle = await TurtlePropsModel.findOne().lean().sort({ issueNumber: -1 }).exec();
        return turtle?.issueNumber ?? 0;
    },

    getOneAnimal: async (assetId?: string) => {
        if (assetId) {
            return await TurtlePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
        }
        return null;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'TRTL', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'turtle-props',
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

    addAchievements: async (assetId, achievements: string[], insert = false): Promise<void> => {
        if (insert) {
            await TurtlePropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await TurtlePropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await TurtlePropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await TurtlePropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await TurtleConnectionModel.updateOne(
            { animalId: connection.animalId, assetId: connection.assetId },
            { $set: connection },
            { upsert: true },
        ).exec();
    },

    upsertTurtleProps: async ({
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
        basePower,
        canBreed,
    }: { assetId: string } & Partial<TurtleProps>): Promise<void> => {
        await TurtlePropsModel.updateOne(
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
                    basePower,
                    canBreed,
                },
            },
            { upsert: true },
        ).exec();
    },

    processTurtleProps: async ({
        assetId,
        color,
        genotype,
        generation,
        genesTemplate,
        issueNumber,
    }: { assetId: string } & Partial<TurtleProps>): Promise<void> => {
        await TurtlePropsModel.updateOne(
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
        await TurtlePropsModel.updateOne(
            { assetId },
            { $set: { offspring, canBreed: false } },
            { upsert: true },
        ).exec();
        await TurtlePropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await TurtlePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return TurtleConnectionModel.deleteMany({ turtleId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return TurtleConnectionModel.findOne({ turtleId: animalId, type }).exec();
    },

    updateMutantOffspring: async (offspring: string, parent: string): Promise<void> => {
        await TurtlePropsModel.updateOne(
            { assetId: parent },
            { $set: { offspring: offspring, canBreed: false } },
        ).exec();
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

        await TurtlePropsModel.bulkWrite(updateParams);
    },

    upsertCanBreed: async (assetId: string, canBreed): Promise<void> => {
        await TurtlePropsModel.updateOne({ assetId }, { $set: { canBreed } }, { upsert: true }).exec();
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
        await TurtlePropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: updateFields }).exec();
        await TurtlePropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    getNoParents: async (): Promise<TurtleProps[]> => {
        const turtles = await TurtlePropsModel.find({
            $or: [
                { offspring: null, generation: { $nin: ['O', 'J'] } },
                { offspring: { $exists: false }, generation: { $nin: ['O', 'J'] } },
                { parents: { $size: 0 }, generation: { $nin: ['G', 'J'] } },
                { parents: { $exists: false }, generation: { $nin: ['G', 'J'] } },
            ],
        }).exec();
        return turtles;
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await TurtlePropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllTurtlesProps: async (filter = {}): Promise<TurtleProps[]> => {
        return TurtlePropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string }[]> => {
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
                    'locks.dApp': {
                        $elemMatch: { $eq: dApp },
                    },
                },
            },
            {
                $project: {
                    assetId: 1,
                },
            },
        ]).exec();
    },

    addCleaningCheck: async (assetIds: string[]): Promise<void> => {
        await TurtlePropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    updateIssueNumber: async (
        turtles: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = turtles.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        const updates = await TurtlePropsModel.bulkWrite(bulkOperations);
        return updates.isOk();
    },

    updateExcluded: async (assetId: string) => {
        return await TurtlePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    getTurtlesWithoutBasePower: async (): Promise<TurtleProps[]> => {
        const turtles = await TurtlePropsModel.find({
            basePower: { $exists: false },
            genotype: { $exists: true },
        }).exec();
        return turtles;
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await TurtlePropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    //TODO: I believe this makes 0.0 sense to use assetId here
    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocProps = await TurtlePropsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocProps = await TurtlePropsModel.findOne({ assetId: newAssetId }).exec();
        const blacklistedDocConnection = await TurtleConnectionModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocConnection = await TurtleConnectionModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocProps && newAssetDocProps) {
            await TurtlePropsModel.deleteOne({ assetId: newAssetId }).exec();
        }
        if (blacklistedDocConnection && newAssetDocConnection) {
            await TurtleConnectionModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await Promise.all([
            TurtlePropsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
            TurtleConnectionModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
        ]);
    },
};

export default turtlesRepository;
