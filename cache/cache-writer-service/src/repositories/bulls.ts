import { BullConnectionModel, BullPropsModel, NftsModel } from '../../../cache-common/models';
import { AnimalProps } from '../../../cache-common/models/animal-props';
import { LocalCacheAnimal } from '../types';

const bullsRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        if (assetId) {
            const bull = await BullPropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
            return bull?.issueNumber ?? 0;
        }
        const bull = await BullPropsModel.findOne().lean().sort({ issueNumber: -1 }).exec();
        return bull?.issueNumber ?? 0;
    },

    getOneAnimal: async (assetId?: string) => {
        if (assetId) {
            return await BullPropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
        }
        return null;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'BULL', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'bull-props',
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
            await BullPropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await BullPropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await BullPropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await BullPropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await BullConnectionModel.updateOne(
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
        await BullPropsModel.updateOne(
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
        await BullPropsModel.updateOne(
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
        await BullPropsModel.updateOne({ assetId }, { $set: { offspring, canBreed: false } }, { upsert: true }).exec();
        await BullPropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await BullPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return BullConnectionModel.deleteMany({ bullId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return BullConnectionModel.findOne({ bullId: animalId, type }).exec();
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

        await BullPropsModel.bulkWrite(updateParams);
    },

    upsertCanBreed: async (assetId: string, canBreed): Promise<void> => {
        await BullPropsModel.updateOne({ assetId }, { $set: { canBreed } }, { upsert: true }).exec();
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
        await BullPropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: updateFields }).exec();
        await BullPropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    updateMutantOffspring: async (offspring: string, parent: string): Promise<void> => {
        await BullPropsModel.updateOne({ assetId: parent }, { $set: { offspring: offspring, canBreed: false } }).exec();
    },

    getNoParents: async (): Promise<AnimalProps[]> => {
        const bulls = await BullPropsModel.find({
            $or: [
                { offspring: null },
                { offspring: { $exists: false } },
                { parents: { $size: 0 } },
                { parents: { $exists: false } },
            ],
        }).exec();
        return bulls;
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await BullPropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllBullsProps: async (filter = {}): Promise<AnimalProps[]> => {
        return BullPropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string; farmingPower: number }[]> => {
        return BullPropsModel.aggregate([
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
        await BullPropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    updateIssueNumber: async (
        bulls: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = bulls.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        const updates = await BullPropsModel.bulkWrite(bulkOperations);
        return updates.isOk();
    },

    updateExcluded: async (assetId: string) => {
        return await BullPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await BullPropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocProps = await BullPropsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocProps = await BullPropsModel.findOne({ assetId: newAssetId }).exec();
        const blacklistedDocConnection = await BullConnectionModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocConnection = await BullConnectionModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocProps && newAssetDocProps) {
            await BullPropsModel.deleteOne({ assetId: newAssetId }).exec();
        }
        if (blacklistedDocConnection && newAssetDocConnection) {
            await BullConnectionModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await Promise.all([
            BullPropsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
            BullConnectionModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
        ]);
    },

    addFarmingPower: async (assetId: string, farmingPower: number): Promise<void> => {
        await BullPropsModel.updateOne({ assetId }, { $set: { farmingPower } }, { upsert: true }).exec();
    },

    removeFarmingPower: async (assetId: string): Promise<void> => {
        await BullPropsModel.updateOne({ assetId }, { $unset: { farmingPower: null } }).exec();
    },
};

export default bullsRepository;
