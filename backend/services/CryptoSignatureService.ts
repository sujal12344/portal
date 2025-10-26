import { signBytes, privateKey as derivePrivateKey, publicKey as derivePublicKey } from '@waves/ts-lib-crypto';
import { log, logError } from '$shared/services/log';

/**
 * Crypto Signature Service for Market Data
 * Replicates Python pywaves.crypto.sign() functionality
 * SECURITY CRITICAL: Uses GAME_TRANSFER_SEED private key
 */
export class CryptoSignatureService {
    private privateKeyString: string;
    private publicKey: string;

    constructor() {
        const seed = process.env.GAME_TRANSFER_SEED;

        if (!seed) {
            throw new Error('[CryptoSignatureService] GAME_TRANSFER_SEED environment variable not configured');
        }

        try {
            // Derive keys from seed (same as pywaves: pw.Address(seed=GAME_TRANSFER_SEED))
            this.privateKeyString = derivePrivateKey(seed);
            this.publicKey = derivePublicKey(seed);

            log('[CryptoSignatureService] Initialized successfully');
        } catch (error) {
            logError(error, '[CryptoSignatureService] Failed to initialize keys');
            throw error;
        }
    }

    /**
     * Sign duck market data
     * Matches Python: /market/signature endpoint
     *
     * String format: "rarity;canbreed;achievement;genes;price;timestamp"
     * Example: "50;true;false;ABCD;5000000000;1634567890000"
     */
    signDuckMarketData(data: {
        rarity: number;
        canBreed: boolean;
        achievement: boolean;
        genes: string;
        price: number;
        timestamp: number;
    }): { signature: string; signData: any; signDataString: string; pubKey: string } {
        try {
            // Create same string format as Python (lowercase booleans!)
            const signDataString = [
                data.rarity.toString(),
                data.canBreed.toString().toLowerCase(),
                data.achievement.toString().toLowerCase(),
                data.genes,
                data.price.toString(),
                data.timestamp.toString(),
            ].join(';');

            log(`[CryptoSignatureService] Signing duck data: ${signDataString}`);

            // Sign the data (matches Python: pw.crypto.sign(acc.privateKey, tempData))
            const dataBytes = Uint8Array.from(Buffer.from(signDataString, 'utf8'));
            const signature = signBytes(this.privateKeyString, dataBytes);

            return {
                signature: Buffer.from(signature).toString('base64'),
                signData: data,
                signDataString,
                pubKey: this.publicKey,
            };
        } catch (error) {
            logError(error, '[CryptoSignatureService] Error signing duck market data');
            throw error;
        }
    }

    /**
     * Sign turtle market data
     * Matches Python: /market/turtle/signature endpoint
     *
     * String format: "rarity;canbreed;price;timestamp"
     * Example: "45;true;3000000000;1634567890000"
     */
    signTurtleMarketData(data: { rarity: number; canBreed: boolean; price: number; timestamp: number }): {
        signature: string;
        signData: any;
        signDataString: string;
        pubKey: string;
    } {
        try {
            const signDataString = [
                data.rarity.toString(),
                data.canBreed.toString().toLowerCase(),
                data.price.toString(),
                data.timestamp.toString(),
            ].join(';');

            log(`[CryptoSignatureService] Signing turtle data: ${signDataString}`);

            const dataBytes = Uint8Array.from(Buffer.from(signDataString, 'utf8'));
            const signature = signBytes(this.privateKeyString, dataBytes);

            return {
                signature: Buffer.from(signature).toString('base64'),
                signData: data,
                signDataString,
                pubKey: this.publicKey,
            };
        } catch (error) {
            logError(error, '[CryptoSignatureService] Error signing turtle market data');
            throw error;
        }
    }

    /**
     * Sign item market data
     * Matches Python: /market/items/signature endpoint
     *
     * String format: "item;price;timestamp"
     * Example: "ART-123;1000000000;1634567890000"
     */
    signItemMarketData(data: { item: string; price: number; timestamp: number }): {
        signature: string;
        signData: any;
        signDataString: string;
        pubKey: string;
    } {
        try {
            const signDataString = [data.item, data.price.toString(), data.timestamp.toString()].join(';');

            log(`[CryptoSignatureService] Signing item data: ${signDataString}`);

            const dataBytes = Uint8Array.from(Buffer.from(signDataString, 'utf8'));
            const signature = signBytes(this.privateKeyString, dataBytes);

            return {
                signature: Buffer.from(signature).toString('base64'),
                signData: data,
                signDataString,
                pubKey: this.publicKey,
            };
        } catch (error) {
            logError(error, '[CryptoSignatureService] Error signing item market data');
            throw error;
        }
    }
}

export default new CryptoSignatureService();
