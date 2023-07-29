export type LocalCacheDuck = {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: string;
    createdAt: Date;
    color: string;
    generation: string;
    genesTemplate: string;
    issueNumber: number;
    parents: string[];
    grownFrom?: string;
};

export type LocalCacheDuckling = {
    assetId: string;
    issueHeight: number;
    issueNumber: number;
    grownFrom?: string;
    createdAt: Date;
    grownByTx: string;
};

export type LocalCacheTurtle = {
    assetId: string;
    issueHeight: number;
    issuer: string;
    name: string;
    createdAt: Date;
    color: string;
    generation: string;
    genesTemplate: string;
    issueNumber: number;
    parents: string[];
};
