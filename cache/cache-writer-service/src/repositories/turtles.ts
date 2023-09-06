import {
    type TurtleProps,
    type TurtleConnection,
    TurtleConnectionModel,
    TurtlePropsModel,
    NftsModel,
    DuckPropsModel,
} from '../../../cache-common/models';
import type { LocalCacheTurtle } from '../types';

const turtlesRepository = {
    getLastIssuedNumber: async (fromHeight: number) => {
        const [turtle] = await NftsModel.aggregate([
            { $match: { type: 'TRTL', issueHeight: { $lt: fromHeight } } },
            { $sort: { issueHeight: -1 } },
            { $limit: 20 },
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
        ]).exec();

        return turtle?.props?.issueNumber ?? 0;
    },

    getUntilHeight: async (height: number): Promise<LocalCacheTurtle[]> => {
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

    addAchievements: async (assetId, achievements: string[]): Promise<void> => {
        await TurtlePropsModel.updateOne({ assetId }, { $addToSet: { achievements } }).exec();
    },

    upsertTurtleConnection: async (connection: {
        turtleId: string;
        assetId: string;
        type: string;
        connectedAt: Date;
    }): Promise<void> => {
        await TurtleConnectionModel.updateOne(
            { turtleId: connection.turtleId, assetId: connection.assetId },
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
        offspring = null,
        excluded = false,
        issueNumber,
        achievements = [],
        parents = [],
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
                },
            },
            { upsert: true },
        ).exec();
    },

    setParentingRelations: async (assetId: string, offspring: string): Promise<void> => {
        await TurtlePropsModel.updateOne({ assetId }, { $set: { offspring } }, { upsert: true }).exec();
        await TurtlePropsModel.updateOne({ assetId: offspring }, { $addToSet: { parents: assetId } }).exec();
    },

    removeOne: async (assetId: string): Promise<void> => {
        await TurtlePropsModel.updateOne({ assetId }, { $set: { excluded: true } }).exec();
    },

    removeConnection: async (connection: Partial<TurtleConnection>) => {
        return TurtleConnectionModel.deleteMany(connection).exec();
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
};

export default turtlesRepository;
