import { EagleConnectionModel, EaglePropsModel, NftsModel } from '../../../cache-common/models';
import { AnimalProps } from '../../../cache-common/models/animal-props';
import { LocalCacheAnimal } from '../types';

const eaglesRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        if (assetId) {
            const eagle = await EaglePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
            return eagle?.issueNumber ?? 0;
        }
        const eagle = await EaglePropsModel.findOne().lean().sort({ issueNumber: -1 }).exec();
        return eagle?.issueNumber ?? 0;
    },

    getOneAnimal: async (assetId?: string) => {
        if (assetId) {
            return await EaglePropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
        }
        return null;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'EAGL', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'eagle-props',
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
            await EaglePropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await EaglePropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await EaglePropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await EaglePropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await EagleConnectionModel.updateOne(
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
        await EaglePropsModel.updateOne(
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
        await EaglePropsModel.updateOne(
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
        await EaglePropsModel.updateOne({ assetId }, { $set: { offspring, canBreed: false } }, { upsert: true }).exec();
        await EaglePropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await EaglePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return EagleConnectionModel.deleteMany({ eagleId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return EagleConnectionModel.findOne({ eagleId: animalId, type }).exec();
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

        await EaglePropsModel.bulkWrite(updateParams);
    },

    upsertCanBreed: async (assetId: string, canBreed): Promise<void> => {
        await EaglePropsModel.updateOne({ assetId }, { $set: { canBreed } }, { upsert: true }).exec();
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
        await EaglePropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: updateFields }).exec();
        await EaglePropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    updateMutantOffspring: async (offspring: string, parent: string): Promise<void> => {
        await EaglePropsModel.updateOne(
            { assetId: parent },
            { $set: { offspring: offspring, canBreed: false } },
        ).exec();
    },

    getNoParents: async (): Promise<AnimalProps[]> => {
        const eagles = await EaglePropsModel.find({
            $or: [
                { offspring: null },
                { offspring: { $exists: false } },
                { parents: { $size: 0 } },
                { parents: { $exists: false } },
            ],
        }).exec();
        return eagles;
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await EaglePropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllEaglesProps: async (filter = {}): Promise<AnimalProps[]> => {
        return EaglePropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string; farmingPower: number }[]> => {
        return EaglePropsModel.aggregate([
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
        await EaglePropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    updateIssueNumber: async (
        eagles: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = eagles.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        const updates = await EaglePropsModel.bulkWrite(bulkOperations);
        return updates.isOk();
    },

    updateExcluded: async (assetId: string) => {
        return await EaglePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await EaglePropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocProps = await EaglePropsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocProps = await EaglePropsModel.findOne({ assetId: newAssetId }).exec();
        const blacklistedDocConnection = await EagleConnectionModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocConnection = await EagleConnectionModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocProps && newAssetDocProps) {
            await EaglePropsModel.deleteOne({ assetId: newAssetId }).exec();
        }
        if (blacklistedDocConnection && newAssetDocConnection) {
            await EagleConnectionModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await Promise.all([
            EaglePropsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
            EagleConnectionModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
        ]);
    },

    addFarmingPower: async (assetId: string, farmingPower: number): Promise<void> => {
        await EaglePropsModel.updateOne({ assetId }, { $set: { farmingPower } }, { upsert: true }).exec();
    },

    removeFarmingPower: async (assetId: string): Promise<void> => {
        await EaglePropsModel.updateOne({ assetId }, { $unset: { farmingPower: null } }).exec();
    },
};

export default eaglesRepository;
