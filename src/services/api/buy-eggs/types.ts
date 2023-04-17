import type { IPaymentLogStatus } from './enums';

export interface IPaymentLog {
    timeStart: number;
    address: string;
    price: number;
    currency: assetId;
    status: IPaymentLogStatus;
    receivedAmount?: number;
}

export interface TransferAddress {
    address: string;
    depositLimits: {
        min: number;
        max: number;
    };
}

export interface TransferPlatform {
    type: 'platform';
    id: string;
    name: string;
    currencies: string[];
}
