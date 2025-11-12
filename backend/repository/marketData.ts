import { MarketDataModel, IMarketDataDocument } from '../models/mongo/market-data';
import { log, logError } from '$shared/services/log';

export interface MarketDataFilters {
    rarity: number;
    hasChildren: number; // 0 = can breed, 1 = cannot breed
    achievement?: boolean; // Filter by achievement presence
    hasExtinctGenes?: boolean; // Filter by extinct vs active genes
    includeAllDucks?: boolean; // Ignore achievement/gene filters (fallback mode)
}

/**
 * Repository for querying historical market data
 * Matches Python scan service marketdataparser.py logic
 */
export class MarketDataRepository {
    // Gene classifications (same as Python)
    private readonly FINISHED_GENS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K'];
    private readonly UNFINISHED_GENS = ['L', 'M', 'N', 'O', 'S', 'T', 'Z'];
    private readonly RARITY_TOLERANCE = 5; // ±5 range for rarity matching

    /**
     * Get historical trades for ducks with filters
     * Matches Python's get_market_from_database() and calculate_fair_price()
     */
    async getHistoricalTrades(filters: MarketDataFilters, limit: number = 20): Promise<IMarketDataDocument[]> {
        try {
            // TEMP: Check if collection has ANY data
            const totalCount = await MarketDataModel.countDocuments({});
            log(`[MarketDataRepository] Total documents in marketdata collection: ${totalCount}`);

            // Base query - matches Python's find dict
            const query: any = {
                hasChildren: filters.hasChildren,
                normalizedPriceWaves: { $gt: 0 }, // Only successful sales with price > 0
                rarity: {
                    $gt: filters.rarity - this.RARITY_TOLERANCE,
                    $lt: filters.rarity + this.RARITY_TOLERANCE,
                },
            };

            // Add specific filters if not querying all ducks (fallback mode)
            if (!filters.includeAllDucks) {
                // Achievement filter
                if (filters.achievement !== undefined) {
                    query.rawAchievements = filters.achievement ? { $ne: '' } : '';
                }

                // Gene filter (extinct vs active genes)
                if (filters.hasExtinctGenes !== undefined) {
                    const genes = filters.hasExtinctGenes ? this.FINISHED_GENS : this.UNFINISHED_GENS;

                    const geneRegex = genes.join('|');

                    // Match Python's regex pattern
                    query.$and = [
                        { duckName: { $regex: `^DUCK-.*(${geneRegex}).*-.*` } },
                        { duckName: { $not: { $regex: '^DUCK-W.*' } } }, // Exclude jackpots
                    ];
                }
            }

            log('[MarketDataRepository] Query:', JSON.stringify(query));

            const results = await MarketDataModel.find(query)
                .sort({ timestamp: -1 }) // Newest first
                .limit(limit + 5) // Get a few extra for safety
                .lean()
                .exec();

            log(`[MarketDataRepository] Found ${results.length} trades`);

            return results as IMarketDataDocument[];
        } catch (error) {
            logError(error, '[MarketDataRepository] Error fetching trades');
            return [];
        }
    }

    /**
     * Get jackpot duck trades
     * Matches Python's calculate_fair_price_jackpot()
     */
    async getJackpotTrades(limit: number = 20): Promise<IMarketDataDocument[]> {
        try {
            const query = {
                normalizedPriceWaves: { $gt: 0 },
                duckName: { $regex: '^DUCK-W.*-JU' }, // Jackpot pattern
            };

            const results = await MarketDataModel.find(query)
                .sort({ timestamp: -1 })
                .limit(limit + 5)
                .lean()
                .exec();

            log(`[MarketDataRepository] Found ${results.length} jackpot trades`);

            return results as IMarketDataDocument[];
        } catch (error) {
            logError(error, '[MarketDataRepository] Error fetching jackpot trades');
            return [];
        }
    }

    /**
     * Get item/artefact trades
     * Matches Python's calculate_fair_price_items()
     */
    async getItemTrades(itemName: string, limit: number = 20): Promise<IMarketDataDocument[]> {
        try {
            const query = {
                duckName: itemName,
            };

            const results = await MarketDataModel.find(query)
                .sort({ timestamp: -1 })
                .limit(limit + 5)
                .lean()
                .exec();

            log(`[MarketDataRepository] Found ${results.length} item trades for ${itemName}`);

            return results as IMarketDataDocument[];
        } catch (error) {
            logError(error, '[MarketDataRepository] Error fetching item trades');
            return [];
        }
    }

    /**
     * Get turtle trades
     * Matches Python's calculate_fair_price_turtles()
     */
    async getTurtleTrades(rarity: number, hasChildren: number, limit: number = 20): Promise<IMarketDataDocument[]> {
        try {
            const query = {
                duckName: { $regex: 'TRTL-.*' },
                hasChildren,
                normalizedPriceWaves: { $gt: 0 },
                rarity: {
                    $gt: rarity - 2, // Turtles use ±2 tolerance (different from ducks)
                    $lt: rarity + 2,
                },
            };

            const results = await MarketDataModel.find(query)
                .sort({ timestamp: -1 })
                .limit(limit + 5)
                .lean()
                .exec();

            log(`[MarketDataRepository] Found ${results.length} turtle trades`);

            return results as IMarketDataDocument[];
        } catch (error) {
            logError(error, '[MarketDataRepository] Error fetching turtle trades');
            return [];
        }
    }
}

export default new MarketDataRepository();
