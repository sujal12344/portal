import { createContext, Dispatch, SetStateAction } from 'react';

import { BuyCryptoStepsEnum, ExchangeData } from '../types';

export interface Context {
    exchangeData: ExchangeData;
    setExchangeData: Dispatch<SetStateAction<ExchangeData>>;
    receivedAmount: number;
    setReceivedAmount: Dispatch<SetStateAction<number>>;
    currentStep: BuyCryptoStepsEnum;
    setCurrentStep: Dispatch<SetStateAction<BuyCryptoStepsEnum>>;
    missingAmount: number;
    depositTimeStart: number;
    setDepositTimeStart: Dispatch<SetStateAction<number>>;
    setDefaultData: () => void;
}

export const BuyWithCryptoContext = createContext<Context | undefined>(undefined);
