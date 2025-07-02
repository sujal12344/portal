import { MutantConnectionModel, MutantPropsModel, NftsModel } from '../../../cache-common/models';
import { AnimalProps } from '../../../cache-common/models/animal-props';
import { LocalCacheAnimal } from '../types';

const mutantsRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        const mutant = await MutantPropsModel.findOne().sort({ issueNumber: -1 }).select('issueNumber').exec();
        return mutant?.issueNumber ?? 0;
    },

    updateOffspring: async (parent1: string, parent2: string, offspring: string, parents: string[]): Promise<void> => {
        await MutantPropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: { offspring } }).exec();
        await MutantPropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'MTNT', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'mutant-props',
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

    processAnimalProps: async ({
        assetId,
        color,
        genotype,
        generation,
        genesTemplate,
        issueNumber,
        description,
    }: { assetId: string } & Partial<AnimalProps>): Promise<void> => {
        await MutantPropsModel.updateOne(
            { assetId },
            {
                $set: {
                    assetId,
                    color,
                    genotype,
                    generation,
                    genesTemplate,
                    issueNumber,
                    description,
                },
            },
            { upsert: true },
        ).exec();
    },

    upsertMutantProps: async ({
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
        description,
    }: { assetId: string } & Partial<AnimalProps>): Promise<void> => {
        await MutantPropsModel.updateOne(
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
                    description,
                },
            },
            { upsert: true },
        )
            .exec()
            .catch((e) => console.log('Error upserting mutant with ' + assetId, e));
    },

    addAchievements: async (assetId, achievements: string[], insert = false): Promise<void> => {
        if (insert) {
            await MutantPropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await MutantPropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await MutantPropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await MutantPropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await MutantPropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllMutantsProps: async (filter?): Promise<AnimalProps[]> => {
        return MutantPropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string; farmingPower: number }[]> => {
        return MutantPropsModel.aggregate([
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

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await MutantConnectionModel.updateOne(
            { animalId: connection.animalId, assetId: connection.assetId },
            { $set: connection },
            { upsert: true },
        ).exec();
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return MutantConnectionModel.deleteMany({ felineId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return MutantConnectionModel.findOne({ felineId: animalId, type }).exec();
    },

    addCleaningCheck: async (assetIds: string[]): Promise<void> => {
        await MutantPropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    setParentingRelations: async (assetId: string, offspring: string): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    updateIssueNumber: async (
        mutants: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = mutants.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        try {
            const updates = await MutantPropsModel.bulkWrite(bulkOperations);
            return updates.isOk();
        } catch (error) {
            console.log('ERROR ON UPDATE ISSUE NUMBER', error);
            return false;
        }
    },

    getMutantsWithoutBasePower: async (): Promise<AnimalProps[]> => {
        const turtles = await MutantPropsModel.find({ basePower: { $exists: false } }).exec();
        return turtles;
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    addFarmingPower: async (assetId: string, farmingPower: number): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId }, { $set: { farmingPower } }, { upsert: true }).exec();
    },

    removeFarmingPower: async (assetId: string): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId }, { $unset: { farmingPower: null } }).exec();
    },
};

export default mutantsRepository;
