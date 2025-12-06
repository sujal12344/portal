import fs from 'fs';
import path from 'path';

interface IConfig {
    EGG_ASSET_ID: string;
    DUCK_INCUBATOR_DAPP_ADDRESS: string;
    TURTLES_INCUBATOR_DAPP: string;
    BULLS_INCUBATOR_DAPP_ADDRESS: string;
    AUCTION_DAPP_ADDRESS: string;
    DUCK_BREEDER_DAPP_ADDRESS: string;
    TURTLES_BREEDER_DAPP: string;
    CANINES_BREEDER_DAPP_ADDRESS: string;
    FELINES_BREEDER_DAPP_ADDRESS: string;
    BULLS_BREEDER_DAPP_ADDRESS: string;
    DUCK_FARMING_DAPP_ADDRESS: string;
    VEGG_FARMING_DAPP_ADDRESS: string;
    TURTLES_FARMING_DAPP_ADDRESS: string;
    CANINES_FARMING_DAPP_ADDRES: string;
    FELINES_FARMING_DAPP_ADDRES: string;
    BULLS_FARMING_DAPP_ADDRESS: string;
    REFERRAL_DAPP_ADDRESS: string;
    DUCK_REBIRTH_DAPP_ADDRESS: string;
    TURTLE_REBIRTH_DAPP_ADDRESS: string;
    CANINE_REBIRTH_DAPP_ADDRESS: string;
    FELINE_REBIRTH_DAPP_ADDRESS: string;
    EAGLE_REBIRTH_DAPP_ADDRESS: string;
    BULL_REBIRTH_DAPP_ADDRESS: string;
    BABY_DUCKS_DAPP_ADDRESS: string;
    RENT_DAPP_ADDRESS: string;
    PETE_DAPP_ADDRESS: string;
    LOOT_BOXES_DAPP_ADDRESS: string;
    NODE_URL: string;
}

export enum PresetConfigsEnum {
    'development' = 'development',
    'production' = 'production',
    'local-production' = 'local-production',
}

export class ConfigService {
    filePath: string;
    config!: IConfig;

    constructor(env: PresetConfigsEnum, filePath: string = './config.json') {
        this.filePath = path.resolve(__dirname, filePath);
        console.log(`Reading configuration for ${env} at ${this.filePath}`);
        const fileContent = JSON.parse(fs.readFileSync(this.filePath, { encoding: 'utf8' }));
        this.config = fileContent[env];
    }

    getValue(key: string): string {
        // Check environment variable first (allows runtime override)
        const envValue = process.env[key];
        if (envValue !== undefined && envValue !== '') {
            return envValue;
        }
        return this.config[key];
    }

    /**
     * Get gRPC URLs as array. Supports GRPC_URLS (comma-separated) or falls back to GRPC_URL.
     * Can be overridden via environment variables.
     */
    getGrpcUrls(): string[] {
        const grpcUrls = this.getValue('GRPC_URLS');
        if (grpcUrls) {
            return grpcUrls
                .split(',')
                .map((url) => url.trim())
                .filter((url) => url.length > 0);
        }

        const grpcUrl = this.getValue('GRPC_URL');
        return grpcUrl ? [grpcUrl] : [];
    }

    getPossibleSuffixValues() {
        return [
            'lockedNFT',
            'withdrawnAmount',
            'asset',
            'referal',
            'initTx',
            'amount',
            'bid',
            'fh',
            'status',
            'recordPrice',
            'perchesAvailable',
        ];
    }
}

let env =
    process.env.NODE_ENV === PresetConfigsEnum.development || process.env.LOAD_CONFIG === PresetConfigsEnum.development
        ? PresetConfigsEnum.development
        : PresetConfigsEnum.production;

if (process.env.LOAD_CONFIG && PresetConfigsEnum[process.env.LOAD_CONFIG]) {
    env = process.env.LOAD_CONFIG as PresetConfigsEnum;
}
console.log(`Starting with env ${env.toUpperCase()}`, process.env.NODE_ENV, process.env.LOAD_CONFIG);
export const configService = new ConfigService(env);
