import { FC, useMemo, useState, useCallback } from 'react';

import { roundAmount } from '$shared/domain/amounts';

import { TradeData } from './types';
import { Context, BuyWithCryptoContext } from './context';
import { BuyCryptoStepsEnum } from '../BuyEggPage/features/types';

const defaultTradeData: TradeData = {
    cryptoType: 'WAVES',
    balance: 0,
    toCount: 0,
    fromCount: 1,
    cryptoFrom: 'WAVES',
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
            missingAmount: Math.max(roundAmount(tradeData.toCount - tradeData.balance, tradeData.cryptoType), 0),
        }),
        [depositTimeStart, tradeData, currentStep, receivedAmount, setDefaultData],
    );

    return <BuyWithCryptoContext.Provider value={value}>{children}</BuyWithCryptoContext.Provider>;
};

export default BuyWithCryptoProvider;
