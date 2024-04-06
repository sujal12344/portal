import { Assets } from '$shared/constants';

export type TradeData = {
    fromCount: number;
    toCount: number;
    balance: number;
    cryptoFrom: keyof Assets;
    cryptoTo: keyof Assets;
};

export type TokenList = { address: string; tokens: string[] };

export type AssetDetails = {
    assetId: string;
    issueHeight: number;
    issueTimestamp: number;
    issuer: string;
    issuerPublicKey: string;
    name: string;
    description: string;
    decimals: number;
    reissuable: boolean;
    quantity: number;
    scripted: boolean;
    minSponsoredAssetFee: number | null;
    originTransactionId: string;
    sequenceInBlock: number;
};

export type AMMDetails = {
    tokens: string[];
    name: string;
    address: string;
};
