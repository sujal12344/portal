import { Schema, Document } from 'mongoose';
import { cacheMongoose } from './index';

/**
 * Interface matching Python marketdata collection schema
 * Used by scan service for market price calculations
 */
export interface IMarketData {
    timestamp: number; // Trade timestamp in milliseconds
    duckName: string; // NFT name (e.g., "DUCK-ABCD-1234", "TRTL-WXYZ", "ART-123")
    amount: number; // Original price in smallest unit
    eggSell: boolean; // true = sold in EGG, false = WAVES
    normalizedPrice: number; // Normalized to EGG
    normalizedPriceWaves: number; // Normalized to WAVES (main field for calculations)
    rarity: number; // Duck/Turtle rarity score
    hasChildren: number; // 0 = can breed, 1 = cannot breed (used breeding slot)
    rawAchievements: string; // Achievement codes (empty string or "A", "ABC", etc.)
    issuer: string; // Seller address
    buyer: string; // Buyer address
}

export interface IMarketDataDocument extends IMarketData, Document {}

const MarketDataSchema = new Schema<IMarketDataDocument>(
    {
        timestamp: { type: Number, required: true, index: true },
        duckName: { type: String, required: true, index: true },
        amount: { type: Number, required: true },
        eggSell: { type: Boolean, required: true },
        normalizedPrice: { type: Number, required: true },
        normalizedPriceWaves: { type: Number, required: true, index: true },
        rarity: { type: Number, required: true, index: true },
        hasChildren: { type: Number, required: true, index: true },
        rawAchievements: { type: String, required: true, default: '', index: true },
        issuer: { type: String, required: true },
        buyer: { type: String, required: true },
    },
    {
        collection: 'marketdata', // Explicit collection name (same as Python)
        timestamps: false, // Don't add createdAt/updatedAt
    },
);

// Compound index for main query pattern (matches Python queries)
MarketDataSchema.index({
    hasChildren: 1,
    normalizedPriceWaves: 1,
    rarity: 1,
    timestamp: -1,
});

// Additional index for gene/achievement queries
MarketDataSchema.index({
    duckName: 1,
    rawAchievements: 1,
    timestamp: -1,
});

export const MarketDataModel = cacheMongoose.model<IMarketDataDocument>(
    'MarketData',
    MarketDataSchema,
    'marketdata', // Explicit collection name
);
