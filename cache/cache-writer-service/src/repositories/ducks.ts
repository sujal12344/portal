import { DuckConnectionModel, DuckPropsModel, NftsModel, type DuckProps } from '../../../cache-common/models';
import type { LocalCacheAnimal } from '../types';

const ducksRepository = {
    getLastIssuedNumber: async (assetId?: string | null) => {
        if (assetId) {
            const duck = await DuckPropsModel.findOne({ assetId }).lean().exec();
            return duck?.issueNumber ?? 0;
        }
        const duck = await DuckPropsModel.findOne().lean().sort({ issueNumber: -1 }).exec();
        return duck?.issueNumber ?? 0;
    },

    getOneAnimal: async (assetId?: string) => {
        if (assetId) {
            return await DuckPropsModel.findOne({
                assetId,
            })
                .lean()
                .exec();
        }
        return null;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheAnimal[]> => {
        return NftsModel.aggregate([
            { $match: { type: 'DUCK', issueHeight: { $lt: height } } },
            {
                $lookup: {
                    from: 'duck-props',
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
                    grownFrom: '$props.grownFrom',
                },
            },
        ]).exec();
    },

    addAchievements: async (assetId, achievements: string[], insert = false): Promise<void> => {
        if (insert) {
            await DuckPropsModel.updateOne(
                { assetId },
                { $addToSet: { achievements: { $each: achievements } } },
            ).exec();
        } else {
            await DuckPropsModel.updateOne({ assetId }, { $set: { achievements } }).exec();
        }
    },

    bulkWrite: async (bulkUpdate: any[]): Promise<void> => {
        await DuckPropsModel.bulkWrite(bulkUpdate);
    },

    removeAllAchievements: async (): Promise<void> => {
        await DuckPropsModel.updateMany({}, { $set: { achievements: [] } }).exec();
    },

    upsertConnection: async (connection: {
        animalId: string;
        assetId: string;
        type: string;
        boostValue: number;
        connectedAt?: Date;
    }): Promise<void> => {
        await DuckConnectionModel.updateOne(
            { duckId: connection.animalId, assetId: connection.assetId },
            { $set: connection },
            { upsert: true },
        ).exec();
    },

    upsertDuckProps: async ({
        assetId,
        generation,
        color,
        genesTemplate,
        genotype,
        offspring = undefined,
        excluded = false,
        grownFrom,
        issueNumber,
        achievements = [],
        parents = [],
        canBreed,
    }: { assetId: string } & Partial<DuckProps>): Promise<void> => {
        await DuckPropsModel.updateOne(
            { assetId },
            {
                $set: {
                    genotype,
                    generation,
                    color,
                    genesTemplate,
                    offspring,
                    excluded,
                    grownFrom,
                    issueNumber,
                    achievements,
                    parents,
                    canBreed,
                },
            },
            { upsert: true },
        )
            .exec()
            .catch((e) => console.log('Error upserting duck with ' + assetId, e));
    },

    processDuckProps: async ({
        assetId,
        color,
        genotype,
        generation,
        genesTemplate,
        issueNumber,
    }: { assetId: string } & Partial<DuckProps>): Promise<void> => {
        await DuckPropsModel.updateOne(
            { assetId },
            {
                $set: {
                    color,
                    genotype,
                    generation,
                    genesTemplate,
                    issueNumber,
                },
            },
            { upsert: true },
        )
            .exec()
            .catch((e) => console.log('Error upserting duck with ' + assetId, e));
    },

    setParentingRelations: async (assetId: string, offspring: string): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { offspring, canBreed: false } }, { upsert: true }).exec();
        await DuckPropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    upsertCanBreed: async (assetId: string, canBreed): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { canBreed } }, { upsert: true }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    batchRemove: async (assetIds: string[]): Promise<void> => {
        await DuckPropsModel.deleteMany({ assetId: { $in: assetIds } }).exec();
    },

    addCleaningCheck: async (assetIds: string[]): Promise<void> => {
        await DuckPropsModel.updateMany(
            { assetId: { $in: assetIds } },
            { $set: { cleaningCheckDate: new Date() } },
        ).exec();
    },

    updateIssueNumber: async (
        ducks: Array<{ assetId: string; issueNumber: number }>,
        threeDaysAgo: Date,
    ): Promise<boolean> => {
        const bulkOperations = ducks.map((update) => ({
            updateOne: {
                filter: { assetId: update.assetId, cleaningCheckDate: { $lt: threeDaysAgo } },
                update: { $set: { issueNumber: update.issueNumber } },
            },
        }));
        try {
            const updates = await DuckPropsModel.bulkWrite(bulkOperations);
            return updates.isOk();
        } catch (error) {
            console.log('ERROR ON UPDATE ISSUE NUMBER', error);
            return false;
        }
    },

    removeConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return DuckConnectionModel.deleteMany({ duckId: animalId, type }).exec();
    },

    findConnection: async ({ animalId, type }: { animalId: string; type: string }) => {
        return DuckConnectionModel.findOne({ duckId: animalId, type }).exec();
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

        await DuckPropsModel.bulkWrite(updateParams);
    },

    getAllDuckProps: async (filter = {}): Promise<DuckProps[]> => {
        return DuckPropsModel.find(filter).exec();
    },

    getAllLocked: async (dApp: string): Promise<{ assetId: string; farmingPower: number }[]> => {
        return DuckPropsModel.aggregate([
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

    getNoParents: async (): Promise<DuckProps[]> => {
        const ducks = await DuckPropsModel.find({
            $or: [
                { offspring: null, generation: { $nin: ['O', 'J'] } },
                { offspring: { $exists: false }, generation: { $nin: ['O', 'J'] } },
                { parents: { $size: 0 }, generation: { $nin: ['G', 'J'] } },
                { parents: { $exists: false }, generation: { $nin: ['G', 'J'] } },
            ],
        }).exec();
        return ducks;
    },

    updateOffspring: async (
        parent1: string,
        parent2: string,
        offspring: string,
        parents: string[],
        isDuckling = false,
        canBreed?: boolean,
    ): Promise<void> => {
        const updateFields: { offspring: string; offspringIsDuckling; canBreed?: boolean } = {
            offspring,
            offspringIsDuckling: isDuckling,
        };
        if (canBreed !== undefined) {
            updateFields.canBreed = canBreed;
        }
        await DuckPropsModel.updateMany({ assetId: { $in: [parent1, parent2] } }, { $set: updateFields }).exec();
        await DuckPropsModel.updateOne({ assetId: offspring }, { $set: { parents } }).exec();
    },

    updateMutantOffspring: async (offspring: string, parent: string): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId: parent }, { $set: { offspring: offspring, canBreed: false } }).exec();
    },

    updateExcluded: async (assetId: string) => {
        return await DuckPropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    addBasePower: async (assetId: string, basePower: number): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { basePower } }).exec();
    },

    resetBasePower: async (assetId: string): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $unset: { basePower: null } }).exec();
    },

    addFarmingPower: async (assetId: string, farmingPower: number): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { farmingPower } }, { upsert: true }).exec();
    },

    removeFarmingPower: async (assetId: string): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $unset: { farmingPower: null } }).exec();
    },

    addVeggBasePower: async (assetId: string, veggBasePower: number): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { veggBasePower } }).exec();
    },

    replaceAssetId: async (blacklistedId: string, newAssetId: string): Promise<void> => {
        const blacklistedDocProps = await DuckPropsModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocProps = await DuckPropsModel.findOne({ assetId: newAssetId }).exec();
        const blacklistedDocConnection = await DuckConnectionModel.findOne({ assetId: blacklistedId }).exec();
        const newAssetDocConnection = await DuckConnectionModel.findOne({ assetId: newAssetId }).exec();

        if (blacklistedDocProps && newAssetDocProps) {
            await DuckPropsModel.deleteOne({ assetId: newAssetId }).exec();
        }
        if (blacklistedDocConnection && newAssetDocConnection) {
            await DuckConnectionModel.deleteOne({ assetId: newAssetId }).exec();
        }

        await Promise.all([
            DuckPropsModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
            DuckConnectionModel.updateOne({ assetId: blacklistedId }, { $set: { assetId: newAssetId } }).exec(),
        ]);
    },

    addVeggFarmingPower: async (assetId: string, veggFarmingPower: number): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $set: { veggFarmingPower } }).exec();
    },

    removeVeggFarmingPower: async (assetId: string): Promise<void> => {
        await DuckPropsModel.updateOne({ assetId }, { $unset: { veggFarmingPower: null } }).exec();
    },
};

export default ducksRepository;
