import fs from 'fs';
import path from 'path';

import { log } from '../utils';

interface IConfig {
    NODE_URL: string;
    RESERVE_NODE_URL: string;
    GRPC_URL: string;
    CACHE_READER_URL: string;
    CACHE_WRITER_URL: string;

    MONGO_USER: string;
    MONGO_PASS: string;
    MONGO_HOST: string;
    MONGO_PORT: string;
    MONGO_DB: string;

    BACKEND_URL: string;

    UWS_PORT: number;
    SENTRY_KEY: string;
    ROLLBAR_KEY: string;

    SPICE_ASSET_ID: string;
    ROPE_DAPP_ADDRESS: string;
    DUCK_CAPACITY_ADDRESS: string;
    GAME_TRANSFER_SEED: string;
    SKILL_TREE_DAPP: string;
    RENT_DAPP_ADDRESS: string;
    AUCTION_DAPP_ADDRESS: string;
    XMAS_STBLE_DAPP_ADDRESS: string;
}

export enum PresetConfigsEnum {
    'development' = 'development',
    'staging' = 'staging',
    'production' = 'production',
    'local-production' = 'local-production',
}

export class ConfigService {
    filePath: string;
    config!: IConfig;

    constructor(env: PresetConfigsEnum, filePath: string = './config.json') {
        this.filePath = path.resolve(__dirname, filePath);
        log(`Reading configuration for ${env} at ${this.filePath}`);
        const fileContent = JSON.parse(fs.readFileSync(this.filePath, { encoding: 'utf8' }));
        this.config = fileContent[env];
        for (const key in this.config) {
            if (process.env[key]) {
                this.config[key] = process.env[key];
            }
        }
        log(this.config);
    }

    getValue(key: string): string {
        return this.config[key];
    }
}

let env =
    process.env.NODE_ENV === PresetConfigsEnum.staging ||
    process.env.NODE_ENV === PresetConfigsEnum.development ||
    process.env.LOAD_CONFIG === PresetConfigsEnum.development
        ? PresetConfigsEnum.development
        : PresetConfigsEnum.production;

if (process.env.LOAD_CONFIG && PresetConfigsEnum[process.env.LOAD_CONFIG]) {
    env = process.env.LOAD_CONFIG as PresetConfigsEnum;
}
log(`Starting with env ${env.toUpperCase()}`, process.env.NODE_ENV, process.env.LOAD_CONFIG);
export const configService = new ConfigService(env);
