import MutantPropsModel, { MutantProps } from '../../../cache-common/models/mutant-props';

const mutantsRepository = {
    getLastIssuedNumber: async (assetId?: string) => {
        const mutant = await MutantPropsModel.findOne().sort({ issueNumber: -1 }).select('issueNumber').exec();
        return mutant?.issueNumber ?? 0;
    },

    updateOffspring: async (parent1: string, parent2: string, offspring: string, parents: string[]): Promise<void> => {
        await MutantPropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: { offspring } }).exec();
        await MutantPropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    upsertMutantProps: async ({
        assetId,
        generation,
        color,
        genesTemplate,
        genotype,
        offspring = null,
        excluded = false,
        issueNumber,
        achievements = [],
        parents = [],
        description,
    }: { assetId: string } & Partial<MutantProps>): Promise<void> => {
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

    removeOne: async (assetId: string): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await MutantPropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    getAllMutantsProps: async (filter): Promise<MutantProps[]> => {
        return MutantPropsModel.find(filter).exec();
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

    getMutantsWithoutBasePower: async (): Promise<MutantProps[]> => {
        const turtles = await MutantPropsModel.find({ basePower: { $exists: false } }).exec();
        return turtles;
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await MutantPropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },
};

export default mutantsRepository;
