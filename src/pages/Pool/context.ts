import { createContext, Dispatch, SetStateAction } from 'react';

import { AssetDetails } from '$shared/types';

import { BuyCryptoStepsEnum } from '../BuyEggPage/features/types';
import { AMMDetails, TokenList, TradeData } from './types';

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
    tokenList: TokenList[];
    setTokenList: Dispatch<SetStateAction<TokenList[]>>;
    selectedPool: AMMDetails | null;
    setSelectedPool: Dispatch<SetStateAction<AMMDetails | null>>;
    detailsAssets: AssetDetails[];
    setDetailsAssets: Dispatch<SetStateAction<AssetDetails[]>>;
}

export const BuyWithCryptoContext = createContext<Context>({} as Context);
