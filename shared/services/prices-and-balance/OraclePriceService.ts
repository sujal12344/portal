import { Assets } from '../../constants';
import { ASSET } from '../../constants';
import type CommonHelperService from '../helper';
import { log } from '../log';

const ORACLE_ADDRESS = '3P8d1E1BLKoD52y3bQJ1bDTd2TD1gpaLn9t';
const PUZZLE_ORACLE = '3PEbqViERCoKnmcSULh6n2aiMvUdSQdCsom';

interface OraclePrice {
    asset: keyof Assets;
    price: number;
    decimals: number;
    source: 'primary' | 'fallback';
}

interface OracleResponse {
    data: Array<{
        key: string;
        value: string | number;
    }>;
}

abstract class OraclePriceService {
    protected abstract helperService: CommonHelperService;
    protected abstract NODE_URL: string;

    private priceCache = new Map<keyof Assets, { price: number; decimals: number; timestamp: number }>();
    private readonly CACHE_TTL = 5 * 60 * 1000;

    /**
     * Fetches asset prices from the new oracle system
     * @param assetName - The asset to get price for
     * @returns Promise with price, decimals, and error information
     */
    async getOraclePrice(assetName: keyof Assets): Promise<{ price: number; decimals: number; error: string | null }> {
        try {
            // Check cache first
            const cached = this.priceCache.get(assetName);
            if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
                return { price: cached.price, decimals: cached.decimals, error: null };
            }

            // Try primary oracle first
            let result = await this.fetchFromPrimaryOracle(assetName);
            if (result.price > 0) {
                this.cachePrice(assetName, result.price, result.decimals);
                return { price: result.price, decimals: result.decimals, error: null };
            }

            // Fallback to Puzzle oracle if primary fails
            log('[WARNING] Primary oracle failed, trying fallback', assetName);
            result = await this.fetchFromFallbackOracle(assetName);
            if (result.price > 0) {
                this.cachePrice(assetName, result.price, result.decimals);
                return { price: result.price, decimals: result.decimals, error: null };
            }

            throw new Error(`No price data available for ${assetName}`);
        } catch (error: any) {
            log('[ERROR] getOraclePrice', assetName, error.message);
            return { price: 0, decimals: 1, error: error.message };
        }
    }

    /**
     * Fetches price data from the primary oracle
     */
    private async fetchFromPrimaryOracle(assetName: keyof Assets): Promise<{ price: number; decimals: number }> {
        try {
            const response: OracleResponse = await this.helperService.http.get(
                `${this.NODE_URL}/addresses/data/${ORACLE_ADDRESS}`,
            );

            // The oracle contains data with asset IDs as keys
            const assetId = this.getAssetIdForOracle(assetName);
            const priceKey = `${assetId}_twap5B`;

            const priceEntry = response.data.find((entry) => entry.key === priceKey);

            if (!priceEntry || !priceEntry.value) {
                throw new Error(`Price not found for ${assetName} in primary oracle`);
            }

            const price = typeof priceEntry.value === 'string' ? parseInt(priceEntry.value, 10) : priceEntry.value;

            return {
                price,
                decimals: 1e6,
            };
        } catch (error: any) {
            log('[ERROR] fetchFromPrimaryOracle', assetName, error.message);
            throw error;
        }
    }

    /**
     * Fetches price data from the fallback Puzzle oracle
     */
    private async fetchFromFallbackOracle(assetName: keyof Assets): Promise<{ price: number; decimals: number }> {
        try {
            const response: OracleResponse = await this.helperService.http.get(
                `${this.NODE_URL}/addresses/data/${PUZZLE_ORACLE}?matches=.*(_lastPrices).*`,
            );

            const assetData = response.data.find((data) => {
                if (assetName === 'WAVES') {
                    return data.key === `WAVES_lastPrices`;
                }
                return data.key === `${ASSET['PRODUCTION'][assetName]}_lastPrices`;
            });

            if (!assetData || !assetData.value) {
                throw new Error(`Price not found for ${assetName} in fallback oracle`);
            }

            const priceString = assetData.value.toString();
            const price = parseInt(priceString.split(',')[0], 10);

            return {
                price,
                decimals: 1e6,
            };
        } catch (error: any) {
            log('[ERROR] fetchFromFallbackOracle', assetName, error.message);
            throw error;
        }
    }

    /**
     * Maps asset names to their corresponding oracle asset IDs
     */
    private getAssetIdForOracle(assetName: keyof Assets): string {
        const assetIdMap: Record<keyof Assets, string> = {
            WAVES: 'WAVES',
            EGG: 'rZMQ6g31Lr7sPAaAoYc4U2PHCVauTuKUSzUbJtUyPZN',
            XTN: 'DuA9k6qs2Qz7sTGzzjBQLXsTXcZ2UrVzgVqAphbLEfJD',
            SPICE: '6AviwdZwDyrh3QBVrJSBceaZCmAudjKXsEWrMMRMqEzj',
            PETE: 'EA7siGMSTxz6EtdpkCiVWQHupFT5N7UbvQrW9kvxCE42',
            USDT: '',
            OLD_EGG: 'rZMQ6g31Lr7sPAaAoYc4U2PHCVauTuKUSzUbJtUyPZN',
            STOLEN_EGG: 'rZMQ6g31Lr7sPAaAoYc4U2PHCVauTuKUSzUbJtUyPZN',
            ETH: 'E4f1yATLygZDeSNrEpgW5L66nGtEmVQLapocLg3PhHX8',
            BTC: 'XjdJKWtPYCz585QB7LnxDP76UGRukazedDubUx9DHQH',
            STREET: '',
            FOMO: '',
            KOLKHOZ: '',
            TURTLE: '',
            LATAM: '',
            EGGPOINT: '',
            DUXPLORER: '',
            PUZZLE: '',
            UNIT0: '',
            TRANSITUM: '',
            TN: '',
        };

        return assetIdMap[assetName] || '';
    }

    /**
     * Cache price data to reduce API calls
     */
    private cachePrice(assetName: keyof Assets, price: number, decimals: number): void {
        this.priceCache.set(assetName, {
            price,
            decimals,
            timestamp: Date.now(),
        });
    }

    /**
     * Clear price cache
     */
    clearCache(): void {
        this.priceCache.clear();
    }
}

export default OraclePriceService;
