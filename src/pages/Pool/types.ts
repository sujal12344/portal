import { Assets } from '$shared/constants';

export type TradeData = {
    fromCount: number;
    toCount: number;
    balance: number;
    cryptoFrom: keyof Assets;
    cryptoTo: keyof Assets;
};

export type TokenList = { address: string; tokens: string[] };

export type AMMDetails = {
    tokens: string[];
    name: string;
    address: string;
};
