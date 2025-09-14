/* eslint-disable @typescript-eslint/no-explicit-any */
import { Model, Schema } from 'mongoose';
import { cacheMongoose } from '../../../models/mongo';

// TODO: Maybe referencing through 'this' could help eliminate this suppression
/* eslint-disable @typescript-eslint/no-use-before-define */

const lru: { ttl: number; data: any[] } = {
    ttl: 0,
    data: null,
};
const TTL = 2 * 60e3;

interface IMarketplace {
    ducks: any[];
    turtles: any[];
    items: any[];
    mutants: any[];
    canines: any[];
    felines: any[];
    eagles: any[];
    updatedAt: number;
}

// eslint-disable-next-line no-undef
interface IMarketplaceDocument extends IMarketplace, Document {}

interface IMarketplaceModel extends Model<IMarketplaceDocument> {
    set: (data: any[]) => Promise<void>;
    get: () => Promise<any>;
    getFromCache: () => Promise<any[]>;
}

const MarketplaceSchema = new Schema<IMarketplaceDocument>(
    {
        ducks: { type: Schema.Types.Array } as any,
        turtles: { type: Schema.Types.Array } as any,
        canines: { type: Schema.Types.Array } as any,
        felines: { type: Schema.Types.Array } as any,
        eagles: { type: Schema.Types.Array } as any,
        items: { type: Schema.Types.Array } as any,
        mutants: { type: Schema.Types.Array } as any,
        updatedAt: { type: Schema.Types.Date } as any,
    },
    { strict: false },
);

const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

MarketplaceSchema.statics.set = async (data: {
    ducks: any[];
    turtles: any[];
    items: any[];
    mutants: any[];
    canines: any[];
    felines: any[];
    eagles: any[];
}) => {
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
            const document = await MarketplaceModel.findOne({});

            if (document) {
                document.ducks = data.ducks;
                document.items = data.items;
                document.turtles = data.turtles;
                document.mutants = data.mutants;
                document.canines = data.canines;
                document.felines = data.felines;
                document.eagles = data.eagles;
                document.updatedAt = Date.now();
                await document.save();
            } else {
                const { ducks, turtles, canines, felines, items, mutants, eagles } = data;
                await MarketplaceModel.create({
                    ducks,
                    turtles,
                    canines,
                    felines,
                    mutants,
                    eagles,
                    items,
                    updatedAt: Date.now(),
                } as any);
            }

            // If we got here, the operation was successful
            return;
        } catch (error) {
            lastError = error as Error;
            console.error(`[MarketplaceModel.set] Attempt ${attempt} failed:`, error);

            if (attempt < MAX_RETRIES) {
                // Wait before retrying
                await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY * attempt));
            }
        }
    }

    // If we've exhausted all retries, throw the last error
    throw new Error(`Failed to update marketplace after ${MAX_RETRIES} attempts. Last error: ${lastError?.message}`);
};

MarketplaceSchema.statics.get = async (): Promise<any[]> => MarketplaceModel.findOne({}).then((d: any) => d.toJSON());

MarketplaceSchema.statics.getFromCache = async (): Promise<any[]> => {
    if (!lru.data || !lru.data.length || !lru.ttl || lru.ttl > Date.now()) {
        const ducks = await MarketplaceModel.get();
        lru.ttl = Date.now() + TTL;
        lru.data = ducks;
        return ducks;
    }
    return lru.data;
};

const MarketplaceModel = cacheMongoose.model<IMarketplaceDocument, IMarketplaceModel>(
    'MarketplaceCache',
    MarketplaceSchema,
);

export default MarketplaceModel;

// export default class MarketplaceModel {
//     public static async set(data: Array<any>): Promise<void> {
//         const document = await cacheMongoose.db.collection(MARKETPLACE_COLLECTION).findOne({});
//         await cacheMongoose.db.collection(MARKETPLACE_COLLECTION).insertMany(data);
//     }
//
//     public static get(): Promise<Array<any>> {
//         return cacheMongoose.db.collection(MARKETPLACE_COLLECTION).find({}).toArray();
//     }
//
//     public static async getFromCache(): Promise<Array<any>> {
//         if (!lru.data || !lru.data.length || !lru.ttl || lru.ttl > Date.now()) {
//             const ducks = await this.get()
//             lru.ttl = Date.now() + TTL
//             lru.data = ducks
//             return ducks
//         }
//         return lru.data
//     }
// }
