import { FelineConnectionModel, FelinePropsModel, NftsModel } from '../../../cache-common/models';
import { AnimalProps } from '../../../cache-common/models/animal-props';
import { LocalCacheAnimal } from '../types';

const felinesRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        if (assetId) {
            const feline = await FelinePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
            return feline?.issueNumber ?? 0;
        }
        const feline = await FelinePropsModel.findOne().lean().sort({ issueNumber: -1 }).exec();
        return feline?.issueNumber ?? 0;
    },

    getOneAnimal: async (assetId?: string) => {
        if (assetId) {
            return await FelinePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
        }
        return null;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'FELI', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'feline-props',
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
            await FelinePropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await FelinePropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await FelinePropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await FelinePropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await FelineConnectionModel.updateOne(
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
        await FelinePropsModel.updateOne(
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
        await FelinePropsModel.updateOne(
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
        await FelinePropsModel.updateOne(
            { assetId },
            { $set: { offspring, canBreed: false } },
            { upsert: true },
        ).exec();
        await FelinePropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await FelinePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return FelineConnectionModel.deleteMany({ felineId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return FelineConnectionModel.findOne({ felineId: animalId, type }).exec();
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

        await FelinePropsModel.bulkWrite(updateParams);
    },

    upsertCanBreed: async (assetId: string, canBreed): Promise<void> => {
        await FelinePropsModel.updateOne({ assetId }, { $set: { canBreed } }, { upsert: true }).exec();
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
        await FelinePropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: updateFields }).exec();
        await FelinePropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    updateMutantOffspring: async (offspring: string, parent: string): Promise<void> => {
        await FelinePropsModel.updateOne(
            { assetId: parent },
            { $set: { offspring: offspring, canBreed: false } },
        ).exec();
    },

    getNoParents: async (): Promise<AnimalProps[]> => {
        const felines = await FelinePropsModel.find({
            $or: [
                { offspring: null, generation: { $nin: ['O', 'J'] } },
                { offspring: { $exists: false }, generation: { $nin: ['O', 'J'] } },
                { parents: { $size: 0 }, generation: { $nin: ['G', 'J'] } },
                { parents: { $exists: false }, generation: { $nin: ['G', 'J'] } },
            ],
        }).exec();
        return felines;
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await FelinePropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllFelinesProps: async (filter = {}): Promise<AnimalProps[]> => {
        return FelinePropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string; farmingPower: number }[]> => {
        return FelinePropsModel.aggregate([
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
        await FelinePropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    updateIssueNumber: async (
        felines: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = felines.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        const updates = await FelinePropsModel.bulkWrite(bulkOperations);
        return updates.isOk();
    },

    updateExcluded: async (assetId: string) => {
        return await FelinePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await FelinePropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocProps = await FelinePropsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocProps = await FelinePropsModel.findOne({ assetId: newAssetId }).exec();
        const blacklistedDocConnection = await FelineConnectionModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocConnection = await FelineConnectionModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocProps && newAssetDocProps) {
            await FelinePropsModel.deleteOne({ assetId: newAssetId }).exec();
        }
        if (blacklistedDocConnection && newAssetDocConnection) {
            await FelineConnectionModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await Promise.all([
            FelinePropsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
            FelineConnectionModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
        ]);
    },

    addFarmingPower: async (assetId: string, farmingPower: number): Promise<void> => {
        await FelinePropsModel.updateOne({ assetId }, { $set: { farmingPower } }, { upsert: true }).exec();
    },

    removeFarmingPower: async (assetId: string): Promise<void> => {
        await FelinePropsModel.updateOne({ assetId }, { $unset: { farmingPower: null } }).exec();
    },
};

export default felinesRepository;
