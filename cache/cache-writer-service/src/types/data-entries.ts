import type { Long } from '@grpc/proto-loader';

import type { NftName } from '../../../cache-common/types';

export type Transfer = { from: string; to: string };

export interface StateData {
    key: string;
    type: 'string' | 'integer' | 'boolean';
    value: string | number | boolean | Long;
}

export interface ReissueChange {
    assetId: string;
    quantity: number | string | Long;
    isReissuable: boolean;
}

export interface TransferChange {
    address: string;
    assetId: string | null;
    amount: number | string | Long;
}

interface Amount {
    assetId: string | null;
    amount: number | string | Long;
}

export type InvokeArgument = boolean | number | string | Long | Buffer | Uint8Array | InvokeArgument[];

export interface SubCall {
    functionName: string;
    dApp: string;
    args: InvokeArgument[];
    payments: Amount[];
}

export interface InvokeMethod {
    functionName: string;
    dApp: string;
    args: InvokeArgument[];
    payments: Amount[];
    subCalls: SubCall[];
}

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

export interface NormalizedDataEntryUpdate {
    address: string;
    key: string;
    value: string | null;
    oldValue: string | null;
}

export interface ParsedStateUpdate {
    assets: AssetStateUpdate[];
    balances: BalanceUpdate[];
    dataEntries: DataEntryUpdate[];
    transfers?: TransferChange[];
    reissues?: ReissueChange[];
}

export interface Token {
    assetId: string;
    name: string;
    decimals: number;
}

export interface INftTransfers {
    fromAddress(address: string): string[];
    toAddress(address: string): string[];
    transferExists(transfer: { toAddress: string }): boolean;
    all(): Array<{ asset: string; from: string; to: string }>;
    eachAsset(fn: (assetId: string, transfer: Transfer) => void | Promise<void>): Promise<void>;
    getTransferredNftIds(name: NftName): string[];
}

export interface ParsedTransaction {
    id: string;
    height: number;
    type: string;
    sender: addressId;
    invokeMethod?: InvokeMethod;
    timestamp: Date;
    stateUpdates: ParsedStateUpdate;
    nftsTransfers: INftTransfers;
}
