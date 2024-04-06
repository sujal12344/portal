import { FC, useMemo, useState, useCallback } from 'react';

import { roundAmount } from '$shared/domain/amounts';
import { AssetDetails } from '$shared/types';

import { AMMDetails, TokenList, TradeData } from './types';
import { Context, BuyWithCryptoContext } from './context';
import { BuyCryptoStepsEnum } from '../BuyEggPage/features/types';

const defaultTradeData: TradeData = {
    balance: 0,
    toCount: 0,
    fromCount: 1,
    cryptoFrom: 'EGG',
    cryptoTo: 'SPICE',
};

export interface Props {
    initialTradeData?: TradeData;
    initialStep?: BuyCryptoStepsEnum;
    initialDepositTimeStart?: number;
    initialReceivedAmount?: number;
}

const BuyWithCryptoProvider: FC<Props> = ({
    children,
    initialReceivedAmount = 0,
    initialTradeData = defaultTradeData,
    initialStep = BuyCryptoStepsEnum.SET_EXCHANGE_DATA,
    initialDepositTimeStart = Date.now(),
}) => {
    const [tradeData, setTradeData] = useState<TradeData>(initialTradeData);
    const [currentStep, setCurrentStep] = useState(initialStep);
    const [depositTimeStart, setDepositTimeStart] = useState(initialDepositTimeStart);
    const [receivedAmount, setReceivedAmount] = useState(initialReceivedAmount);
    const [tokenList, setTokenList] = useState<TokenList[]>([]);
    const [selectedPool, setSelectedPool] = useState<AMMDetails | null>(null);
    const [detailsAssets, setDetailsAssets] = useState<AssetDetails[]>([]);

    const setDefaultData = useCallback(() => {
        setTradeData(defaultTradeData);
        setCurrentStep(BuyCryptoStepsEnum.SET_EXCHANGE_DATA);
        setDepositTimeStart(Date.now());
    }, []);

    const value = useMemo<Context>(
        () => ({
            depositTimeStart,
            setDepositTimeStart,
            tradeData,
            setTradeData,
            currentStep,
            setCurrentStep,
            receivedAmount,
            setReceivedAmount,
            setDefaultData,
            missingAmount: Math.max(roundAmount(tradeData.toCount - tradeData.balance, tradeData.cryptoTo), 0),
            tokenList,
            setTokenList,
            selectedPool,
            setSelectedPool,
            detailsAssets,
            setDetailsAssets,
        }),
        [
            depositTimeStart,
            tradeData,
            currentStep,
            receivedAmount,
            setDefaultData,
            tokenList,
            selectedPool,
            detailsAssets,
        ],
    );

    return <BuyWithCryptoContext.Provider value={value}>{children}</BuyWithCryptoContext.Provider>;
};

export default BuyWithCryptoProvider;
