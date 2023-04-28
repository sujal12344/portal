import { Assets } from '$shared/constants';

export type TradeData = {
    fromCount: number;
    toCount: number;
    balance: number;
    cryptoFrom: keyof Assets;
    cryptoTo: keyof Assets;
};
