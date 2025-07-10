import { NftName } from './nfts';

export interface Amount {
    assetId: string | null;
    amount: string;
}

export type InvokeArgument = boolean | number | string | Buffer | Uint8Array;

export interface AssetDetails {
    assetId: string;
    nft: boolean;
    name: NftName;
    decimals: number;
    description: string;
    issuer: string;
    lastUpdatedHeight: number;
    volume: number;
}

export interface AssetStateUpdate {
    after: AssetDetails | null;
    before: AssetDetails | null;
}

export interface BalanceUpdate {
    address: string;
    assetId: string;
    after: number;
    before: number;
}

export interface DataEntryUpdate {
    address: string;
    key: string;
    value: string | Buffer | null;
    oldValue: string | Buffer | null;
}

export interface SubCall {
    functionName: string;
    dApp: string;
    args: InvokeArgument[];
    payments: Amount[];
}

export interface InvokeTransactionParams {
    dApp?: string[];
    sender?: string;
    functionName?: string[];
    txId?: string[];
    from?: number;
    to?: number;
    limit?: number;
}
