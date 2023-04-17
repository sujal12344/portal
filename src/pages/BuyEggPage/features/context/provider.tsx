import { FC, useMemo, useState, useCallback } from 'react';

import { roundAmount } from '$shared/domain/amounts';

import { ExchangeData, BuyCryptoStepsEnum } from '../types';
import { Context, BuyWithCryptoContext } from './context';

const defaultExchangeData: ExchangeData = {
    cryptoCount: 0,
    cryptoType: 'WAVES',
    eggsCount: 0,
    balance: 0,
};

export interface Props {
    initialExchangeData?: ExchangeData;
    initialStep?: BuyCryptoStepsEnum;
    initialDepositTimeStart?: number;
    initialReceivedAmount?: number;
}

const BuyWithCryptoProvider: FC<Props> = ({
    children,
    initialReceivedAmount = 0,
    initialExchangeData = defaultExchangeData,
    initialStep = BuyCryptoStepsEnum.SET_EXCHANGE_DATA,
    initialDepositTimeStart = Date.now(),
}) => {
    const [exchangeData, setExchangeData] = useState<ExchangeData>(initialExchangeData);
    const [currentStep, setCurrentStep] = useState(initialStep);
    const [depositTimeStart, setDepositTimeStart] = useState(initialDepositTimeStart);
    const [receivedAmount, setReceivedAmount] = useState(initialReceivedAmount);

    const setDefaultData = useCallback(() => {
        setExchangeData(defaultExchangeData);
        setCurrentStep(BuyCryptoStepsEnum.SET_EXCHANGE_DATA);
        setDepositTimeStart(Date.now());
    }, []);

    const value = useMemo<Context>(
        () => ({
            depositTimeStart,
            setDepositTimeStart,
            exchangeData,
            setExchangeData,
            currentStep,
            setCurrentStep,
            receivedAmount,
            setReceivedAmount,
            setDefaultData,
            missingAmount: Math.max(
                roundAmount(exchangeData.cryptoCount - exchangeData.balance, exchangeData.cryptoType),
                0,
            ),
        }),
        [depositTimeStart, exchangeData, currentStep, receivedAmount, setDefaultData],
    );

    return <BuyWithCryptoContext.Provider value={value}>{children}</BuyWithCryptoContext.Provider>;
};

export default BuyWithCryptoProvider;
