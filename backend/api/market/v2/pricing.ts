import express from 'express';
import marketPriceService from '../../../services/MarketPriceService';
import { log, logError } from '$shared/services/log';
import { parseBoolean } from '../../../utils';

const router = express.Router();

/**
 * GET /api/v2/market/pricing
 * Calculate market prices for ducks (batch mode)
 *
 * Query params (all comma-separated for batch):
 * - rarities: e.g., "50,60,70"
 * - canbreed: e.g., "true,false,true"
 * - achievement: e.g., "false,true,false"
 * - genes: e.g., "ABCD,LMNO,WXYZ"
 *
 * Matches Python: GET /market?rarities=...&canbreed=...&achievement=...&genes=...
 */
router.get('/pricing', async (req, res) => {
    try {
        const { rarities, canbreed, achievement, genes } = req.query;

        // Validate required params
        if (!rarities || !canbreed || !achievement || !genes) {
            return res.status(400).json({
                error: 'Missing required parameters: rarities, canbreed, achievement, genes',
            });
        }

        // Parse arrays
        const raritiesArray = (rarities as string).split(',').map(Number);
        const canbreedArray = (canbreed as string).split(',').map(parseBoolean);
        const achievementArray = (achievement as string).split(',').map(parseBoolean);
        const genesArray = (genes as string).split(',');

        // Validate array lengths match
        const length = raritiesArray.length;
        if (canbreedArray.length !== length || achievementArray.length !== length || genesArray.length !== length) {
            return res.status(400).json({
                error: 'All parameter arrays must have the same length',
            });
        }

        log(`[Market Pricing API] Calculating ${length} prices`);

        // Build params array
        const params = raritiesArray.map((rarity, i) => ({
            rarity,
            canBreed: canbreedArray[i],
            achievement: achievementArray[i],
            genes: genesArray[i],
            jackpot: genesArray[i]?.includes('W'), // Auto-detect jackpot
        }));

        // Calculate prices (with trade history)
        const results = await marketPriceService.calculateDuckPricesBatch(params, true);

        res.json(results);
    } catch (error) {
        logError(error, '[Market Pricing API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/v2/market/turtle/pricing
 * Calculate market price for turtle
 *
 * Query params:
 * - rarities: single number
 * - canbreed: 'true' or 'false'
 *
 * Matches Python: GET /market/turtle/signature (but without signature)
 */
router.get('/turtle/pricing', async (req, res) => {
    try {
        const { rarities, canbreed } = req.query;

        if (!rarities || !canbreed) {
            return res.status(400).json({
                error: 'Missing required parameters: rarities, canbreed',
            });
        }

        const rarity = Number(rarities);
        const canBreed = parseBoolean(canbreed as string);

        log(`[Market Turtle Pricing API] Calculating price for rarity=${rarity}, canBreed=${canBreed}`);

        const result = await marketPriceService.calculateTurtlePrice({ rarity, canBreed }, true);

        res.json(result);
    } catch (error) {
        logError(error, '[Market Turtle Pricing API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

/**
 * GET /api/v2/market/items/pricing
 * Calculate market price for item/artefact
 *
 * Query params:
 * - item: item name (e.g., "ART-123", "PETE")
 *
 * Matches Python: GET /market/items/signature (but without signature)
 */
router.get('/items/pricing', async (req, res) => {
    try {
        const { item } = req.query;

        if (!item) {
            return res.status(400).json({
                error: 'Missing required parameter: item',
            });
        }

        log(`[Market Item Pricing API] Calculating price for item=${item}`);

        const result = await marketPriceService.calculateItemPrice({ itemName: item as string }, true);

        res.json(result);
    } catch (error) {
        logError(error, '[Market Item Pricing API] Error');
        res.status(500).json({ error: 'Internal server error' });
    }
});

export default router;
