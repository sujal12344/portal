import type { Assets } from '$shared/constants';

export type ExchangeData = {
    eggsCount: number;
    cryptoType: keyof Assets;
    cryptoCount: number;
    balance: number;
};

export enum BuyCryptoStepsEnum {
    SET_EXCHANGE_DATA = 'SET_EXCHANGE_DATA',
    SUCCESS = 'SUCCESS',
    DO_DEPOSIT = 'DO_DEPOSIT',
    EXPECTATION = 'EXPECTATION',
    RECEIVED = 'RECEIVED',
}

export enum BuyVariants {
    CRYPTO = 'CRYPTO',
    BANK_CARD = 'BANK_CARD',
    EXCHANGERS = 'EXCHANGERS',
}
