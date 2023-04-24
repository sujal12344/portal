import { createContext, Dispatch, SetStateAction } from 'react';

import { BuyCryptoStepsEnum } from '../BuyEggPage/features/types';
import { TradeData } from './types';

export interface Context {
    tradeData: TradeData;
    setTradeData: Dispatch<SetStateAction<TradeData>>;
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
