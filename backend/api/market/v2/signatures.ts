import express from 'express';
import marketPriceService from '../../../services/MarketPriceService';
import cryptoSignatureService from '../../../services/CryptoSignatureService';
import { log, logError } from '$shared/services/log';
import { parseBoolean } from '../../../utils';

const router = express.Router();

/**
 * GET /api/v2/market/signature
 * Calculate duck market price and return cryptographic signature
 *
 * Query params:
 * - rarities: single number (rarity score)
 * - canbreed: 'true' or 'false'
 * - achievement: 'true' or 'false'
 * - genes: gene string (e.g., "ABCD")
 *
 * Matches Python: GET /market/signature
 */
router.get('/signature', async (req, res) => {
    try {
        const { rarities, canbreed, achievement, genes } = req.query;

        if (!rarities || !canbreed || !achievement || !genes) {
            return res.status(400).json({
                error: 'Missing required parameters: rarities, canbreed, achievement, genes',
            });
        }

        const rarity = Number(rarities);
        const canBreed = parseBoolean(canbreed as string);
        const hasAchievement = parseBoolean(achievement as string);
        const geneString = genes as string;

        log(
            `[Market Signature API] Duck: rarity=${rarity}, canBreed=${canBreed}, achievement=${hasAchievement}, genes=${geneString}`,
        );

        // Get market price (from MarketPriceService)
        const { marketPrice } = await marketPriceService.calculateDuckPrice({
            rarity,
            canBreed,
            achievement: hasAchievement,
            genes: geneString,
            jackpot: geneString.includes('W'),
        });

        // Create signature
        const timestamp = Date.now();
        const signatureResult = cryptoSignatureService.signDuckMarketData({
            rarity: Math.floor(rarity), // Integer in signature
            canBreed,
            achievement: hasAchievement,
            genes: geneString,
            price: marketPrice,
            timestamp,
        });

        res.json({
            marketPrice,
            ...signatureResult,
        });
    } catch (error) {
        logError(error, '[Market Signature API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/v2/market/turtle/signature
 * Calculate turtle market price and return cryptographic signature
 *
 * Query params:
 * - rarities: single number (rarity score)
 * - canbreed: 'true' or 'false'
 *
 * Matches Python: GET /market/turtle/signature
 */
router.get('/turtle/signature', async (req, res) => {
    try {
        const { rarities, canbreed } = req.query;

        if (!rarities || !canbreed) {
            return res.status(400).json({
                error: 'Missing required parameters: rarities, canbreed',
            });
        }

        const rarity = Number(rarities);
        const canBreed = parseBoolean(canbreed as string);

        log(`[Market Turtle Signature API] Turtle: rarity=${rarity}, canBreed=${canBreed}`);

        // Get market price
        const { marketPrice } = await marketPriceService.calculateTurtlePrice({ rarity, canBreed });

        // Create signature
        const timestamp = Date.now();
        const signatureResult = cryptoSignatureService.signTurtleMarketData({
            rarity: Math.floor(rarity), // Integer in signature
            canBreed,
            price: marketPrice,
            timestamp,
        });

        res.json({
            marketPrice,
            ...signatureResult,
        });
    } catch (error) {
        logError(error, '[Market Turtle Signature API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/v2/market/mutant/signature
 * Calculate mutant market price and return cryptographic signature
 * Mutants use same logic as turtles (rarity + canBreed)
 *
 * Query params:
 * - rarities: single number (rarity score)
 * - canbreed: 'true' or 'false'
 */
router.get('/mutant/signature', async (req, res) => {
    try {
        const { rarities, canbreed } = req.query;

        if (!rarities || !canbreed) {
            return res.status(400).json({
                error: 'Missing required parameters: rarities, canbreed',
            });
        }

        const rarity = Number(rarities);
        const canBreed = parseBoolean(canbreed as string);

        log(`[Market Mutant Signature API] Mutant: rarity=${rarity}, canBreed=${canBreed}`);

        // Get market price (using turtle logic as mutants have same structure)
        const { marketPrice } = await marketPriceService.calculateTurtlePrice({ rarity, canBreed });

        // Create signature
        const timestamp = Date.now();
        const signatureResult = cryptoSignatureService.signTurtleMarketData({
            rarity: Math.floor(rarity), // Integer in signature
            canBreed,
            price: marketPrice,
            timestamp,
        });

        res.json({
            marketPrice,
            ...signatureResult,
        });
    } catch (error) {
        logError(error, '[Market Mutant Signature API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/v2/market/items/signature
 * Calculate item market price and return cryptographic signature
 *
 * Query params:
 * - item: item name (e.g., "ART-123", "PETE")
 *
 * Matches Python: GET /market/items/signature
 */
router.get('/items/signature', async (req, res) => {
    try {
        const { item } = req.query;

        if (!item) {
            return res.status(400).json({
                error: 'Missing required parameter: item',
            });
        }

        const itemName = item as string;

        log(`[Market Item Signature API] Item: ${itemName}`);

        // Get market price
        const { marketPrice } = await marketPriceService.calculateItemPrice({ itemName });

        // Create signature
        const timestamp = Date.now();
        const signatureResult = cryptoSignatureService.signItemMarketData({
            item: itemName,
            price: marketPrice,
            timestamp,
        });

        res.json({
            marketPrice,
            ...signatureResult,
        });
    } catch (error) {
        logError(error, '[Market Item Signature API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
