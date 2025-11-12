import { IMarketDataDocument } from '../models/mongo/market-data';
import marketDataRepository, { MarketDataRepository, MarketDataFilters } from '../repository/marketData';
import { log, logError } from '$shared/services/log';
import type { IMarketPrice } from '$shared/types';

export interface MarketPriceParams {
    rarity: number;
    canBreed: boolean;
    achievement: boolean;
    genes: string;
    jackpot?: boolean;
}

export interface TurtlePriceParams {
    rarity: number;
    canBreed: boolean;
}

export interface ItemPriceParams {
    itemName: string;
}

/**
 * Market Price Calculation Service
 * Replicates Python scan service marketdataparser.py logic in TypeScript
 */
export class MarketPriceService {
    constructor(private repository: MarketDataRepository) {}

    /**
     * Calculate median-high value from array of numbers
     * Matches Python's statistics.median_high()
     *
     * For odd-length arrays: returns middle element
     * For even-length arrays: returns higher of two middle elements
     */
    private calculateMedianHigh(arr: number[]): number {
        if (arr.length === 0) return 0;

        const sorted = [...arr].sort((a, b) => a - b);
        log(`[MarketPriceService] Calculating median_high for sorted array: ${sorted}`);
        const mid = Math.floor(sorted.length / 2);

        // Python's median_high behavior:
        // - Odd length: return middle element
        // - Even length: return the higher middle element
        return sorted.length % 2 === 0 ? sorted[mid] : sorted[mid];
    }

    /**
     * Convert trades to IMarketPrice format
     */
    private formatMarketPrice(trades: IMarketDataDocument[], includeLastTrades: boolean = false): IMarketPrice {
        log(`[MarketPriceService] formatMarketPrice called with ${trades.length} trades`);

        if (trades.length === 0) {
            log('[MarketPriceService] No trades found, returning 0 price');
            return {
                marketPrice: 0,
                lastTrades: [],
            };
        }

        const prices = trades.map((t) => t.normalizedPriceWaves);
        const medianPrice = this.calculateMedianHigh(prices);

        log(`[MarketPriceService] Calculated median_high: ${medianPrice} from ${prices.length} prices`);
        log(`[MarketPriceService] Price range: ${Math.min(...prices)} - ${Math.max(...prices)}`);

        const lastTrades = includeLastTrades
            ? trades.slice(0, 20).map((t) => ({
                  timestamp: t.timestamp as timestamp,
                  amount: t.normalizedPriceWaves as integer,
              }))
            : [];

        return {
            marketPrice: Math.floor(medianPrice),
            lastTrades,
        };
    }

    /**
     * Check if genes string contains extinct genes
     */
    private hasExtinctGenes(genes: string): boolean {
        const extinctGenes = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'K'];
        return extinctGenes.some((gene) => genes.includes(gene));
    }

    /**
     * Calculate fair price with fallback logic
     * Matches Python's get_market_data_normal() logic:
     * 1. Try specific query (with achievement/gene filters)
     * 2. If <3 trades AND (has achievement OR extinct genes), try broader query
     * 3. Use broader results if more trades OR higher price
     */
    private async calculateFairPriceWithFallback(
        filters: MarketDataFilters,
        size: number = 20,
        withTrades: boolean = false,
    ): Promise<IMarketPrice> {
        log('[MarketPriceService] calculateFairPriceWithFallback START');
        log('[MarketPriceService] Filters:', JSON.stringify(filters));

        // Try specific query first
        const specificTrades = await this.repository.getHistoricalTrades({ ...filters, includeAllDucks: false }, size);

        log(`[MarketPriceService] Specific query found ${specificTrades.length} trades`);

        // Fallback logic: if <3 trades with filters, try broader query
        if ((filters.achievement || filters.hasExtinctGenes) && specificTrades.length <= 3) {
            log('[MarketPriceService] <3 trades found, trying broader query (all_ducks=True)');

            const broadTrades = await this.repository.getHistoricalTrades(
                { ...filters, includeAllDucks: true }, // Remove achievement/gene filters
                size,
            );

            log(`[MarketPriceService] Broad query found ${broadTrades.length} trades`);

            // Use broad results if more trades OR higher price
            if (broadTrades.length > 3) {
                const specificPrice = this.formatMarketPrice(specificTrades, false);
                const broadPrice = this.formatMarketPrice(broadTrades, false);

                log(
                    `[MarketPriceService] Comparing prices - Specific: ${specificPrice.marketPrice}, Broad: ${broadPrice.marketPrice}`,
                );

                if (broadPrice.marketPrice > specificPrice.marketPrice) {
                    log('[MarketPriceService] Using broader query (higher price)');
                    return this.formatMarketPrice(broadTrades, withTrades);
                }
            }
        }

        const result = this.formatMarketPrice(specificTrades, withTrades);
        log(`[MarketPriceService] Final result: ${result.marketPrice}`);
        return result;
    }

    /**
     * Calculate duck market price
     * Matches Python's get_market_data() → get_market_data_normal()
     */
    async calculateDuckPrice(params: MarketPriceParams, withTrades: boolean = false): Promise<IMarketPrice> {
        try {
            log('[MarketPriceService] ===== CALCULATE DUCK PRICE START =====');
            log('[MarketPriceService] Params:', JSON.stringify(params));

            // Handle jackpot ducks separately
            if (params.jackpot || params.genes?.includes('W')) {
                log('[MarketPriceService] Detected jackpot duck (genes include W)');
                return this.calculateJackpotPrice(withTrades);
            }

            const filters: MarketDataFilters = {
                rarity: Math.round(params.rarity),
                hasChildren: params.canBreed ? 0 : 1,
                achievement: params.achievement,
                hasExtinctGenes: this.hasExtinctGenes(params.genes),
            };

            const result = await this.calculateFairPriceWithFallback(filters, 20, withTrades);
            log('[MarketPriceService] ===== CALCULATE DUCK PRICE END =====');
            return result;
        } catch (error) {
            logError(error, '[MarketPriceService] Error calculating duck price');
            return { marketPrice: 0, lastTrades: [] };
        }
    }

    /**
     * Calculate jackpot duck price
     * Matches Python's get_market_data_jackpot()
     */
    async calculateJackpotPrice(withTrades: boolean = false): Promise<IMarketPrice> {
        try {
            log('[MarketPriceService] ===== CALCULATE JACKPOT PRICE START =====');

            const trades = await this.repository.getJackpotTrades(20);
            log(`[MarketPriceService] Found ${trades.length} jackpot trades`);

            const result = this.formatMarketPrice(trades, withTrades);
            log(`[MarketPriceService] Jackpot result: ${result.marketPrice}`);
            return result;
        } catch (error) {
            logError(error, '[MarketPriceService] Error calculating jackpot price');
            return { marketPrice: 0, lastTrades: [] };
        }
    }

    /**
     * Calculate item market price
     * Matches Python's get_market_data_artefact()
     */
    async calculateItemPrice(params: ItemPriceParams, withTrades: boolean = false): Promise<IMarketPrice> {
        try {
            log('[MarketPriceService] ===== CALCULATE ITEM PRICE START =====');
            log('[MarketPriceService] Item name:', params.itemName);

            const trades = await this.repository.getItemTrades(params.itemName, 20);
            log(`[MarketPriceService] Found ${trades.length} item trades`);

            if (trades.length === 0) {
                // Default price if no trades (matches Python: 10_0000_0000)
                log('[MarketPriceService] No trades found, returning default price: 10_0000_0000');
                return { marketPrice: 10_0000_0000, lastTrades: [] };
            }

            const result = this.formatMarketPrice(trades, withTrades);
            log(`[MarketPriceService] Item result: ${result.marketPrice}`);
            return result;
        } catch (error) {
            logError(error, '[MarketPriceService] Error calculating item price');
            return { marketPrice: 10_0000_0000, lastTrades: [] };
        }
    }

    /**
     * Calculate turtle market price
     * Matches Python's get_market_data_turtles()
     */
    async calculateTurtlePrice(params: TurtlePriceParams, withTrades: boolean = false): Promise<IMarketPrice> {
        try {
            log('[MarketPriceService] ===== CALCULATE TURTLE PRICE START =====');
            log('[MarketPriceService] Params:', JSON.stringify(params));

            const trades = await this.repository.getTurtleTrades(
                Math.round(params.rarity),
                params.canBreed ? 0 : 1,
                20,
            );
            log(`[MarketPriceService] Found ${trades.length} turtle trades`);

            if (trades.length === 0) {
                // Default price if no trades (matches Python: 50_0000_0000)
                log('[MarketPriceService] No trades found, returning default price: 50_0000_0000');
                return { marketPrice: 50_0000_0000, lastTrades: [] };
            }

            const result = this.formatMarketPrice(trades, withTrades);
            log(`[MarketPriceService] Turtle result: ${result.marketPrice}`);
            return result;
        } catch (error) {
            logError(error, '[MarketPriceService] Error calculating turtle price');
            return { marketPrice: 50_0000_0000, lastTrades: [] };
        }
    }

    /**
     * Calculate multiple duck prices in batch
     * Matches Python's market_result_list()
     */
    async calculateDuckPricesBatch(ducks: MarketPriceParams[], withTrades: boolean = false): Promise<IMarketPrice[]> {
        try {
            log(`[MarketPriceService] Calculating ${ducks.length} duck prices in batch`);

            const results = await Promise.all(ducks.map((duck) => this.calculateDuckPrice(duck, withTrades)));

            return results;
        } catch (error) {
            logError(error, '[MarketPriceService] Error calculating duck prices batch');
            return ducks.map(() => ({ marketPrice: 0, lastTrades: [] }));
        }
    }
}

export default new MarketPriceService(marketDataRepository);
