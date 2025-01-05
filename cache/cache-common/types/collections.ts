export interface IOneContractStateKey {
    contract: string;
    key: string;
    prefix: string;
    suffixes?: Array<string>;
    fullKey: string;
    toDelete: boolean;
    type: 'string' | 'integer' | 'boolean';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    value: any | boolean;
}

export interface ITransactionData {
    id: string;
    timestamp: number;
}

export interface ICollectiveFarmType {
    title: string;
    description: string;
    imageUrl: string;
    cover: string;
    address: string;
    contract: string;
    shareTokenId: string; // legacy
    shareAssetId: string;
    threshold: number;
    socials: Array<{ slug: string; link: string }>;
    fee: number;
    totalLiquidity: number;
    participants: number;
    distribution: Record<string, number>;
    eggBalance: number;
    wavesBalance: number;
    locked_investments: boolean;
}

export interface ICollectiveFarmReward {
    address: string;
    collectiveFarm: string;
    amount: number;
    timestamp: Date;
}

export type AppConfig = {
    id: string;
    name: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    value: any;
};

export interface IBreeding {
    assetType: 'DUCK' | 'TRTL' | 'CANI' | 'FELI' | 'MTNT';
    asset1Id: string;
    asset2Id: string;
    timestamp: Date;
    issueHeight: number;
    transactionId: string;
}

export interface IHatches {
    assetType: 'DUCK' | 'TRTL' | 'FELI' | 'CANI' | 'MTNT';
    assetId: string;
    timestamp: Date;
    issueHeight: number;
    transactionId: string;
}

export interface IRebirths {
    assetType: 'DUCK' | 'TRTL' | 'FELI' | 'CANI';
    assetId: string;
    timestamp: Date;
    issueHeight: number;
    transactionId: string;
}

export interface IShakeIt {
    assetType: 'ART';
    assetId: string;
    timestamp: Date;
    issueHeight: number;
    transactionId: string;
}
