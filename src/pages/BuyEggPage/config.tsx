import { SetStateAction, SyntheticEvent, Dispatch } from 'react';
import { TFunction } from 'react-i18next';

import { ASSETS_BIMAP } from '$shared/domain/constants';
import DECIMALS from '$shared/domain/decimals';
import { roundAmount } from '$shared/domain/amounts';

import { ROUTES } from '$/constants';
import { IPaymentLog, IPaymentLogStatus } from '$/services/api/buy-eggs';
import getUrl from '$/utils/getUrl';

import { BuyCryptoStepsEnum } from './features/types';
import BuyEggAccordionSummary from './BuyEggAccordionSummary';
import BuyWithCryptoContent from './BuyWithCryptoContent';
import DepositsSummary from './DepositsSummary';
import ExchangeContent from './ExchangeContent';
import { Summary, Details } from './types';
import getDepositTabId from './utils';
import { ProviderProps } from './features/context';
import BANK_CARD_LINK from './features/constants';

export const getSummaries = (
    t: TFunction,
    activeId: string,
    deposits: IPaymentLog[],
    onClick: (e: SyntheticEvent<any>) => void,
    turnOffRouting?: boolean,
): Summary[] => [
    {
        id: ROUTES.BUY_EGG,
        item: (
            <BuyEggAccordionSummary
                turnOffRouting={turnOffRouting}
                id={ROUTES.BUY_EGG}
                href={ROUTES.BUY_EGG}
                activeId={activeId}
                onClick={onClick}
                title={t('buy_egg.buy_variants.buy_with_crypto')}
            />
        ),
    },
    {
        id: BANK_CARD_LINK,
        item: (
            <BuyEggAccordionSummary
                isExternal
                turnOffRouting={turnOffRouting}
                id={BANK_CARD_LINK}
                href={BANK_CARD_LINK}
                activeId={activeId}
                onClick={onClick}
                title={t('buy_egg.buy_variants.buy_with_bank_card')}
            />
        ),
    },
    {
        id: ROUTES.BUY_EGG_EXCHANGES,
        item: (
            <BuyEggAccordionSummary
                turnOffRouting={turnOffRouting}
                id={ROUTES.BUY_EGG_EXCHANGES}
                href={ROUTES.BUY_EGG_EXCHANGES}
                activeId={activeId}
                onClick={onClick}
                title={t('buy_egg.buy_variants.exchanges')}
            />
        ),
    },
    {
        id: '',
        item: (
            <BuyEggAccordionSummary
                isAlwaysOpen
                id={ROUTES.BUY_EGG_EXCHANGES}
                activeId={activeId}
                isHidden={!deposits.length}
                title={t('buy_egg.deposits_in_process.title')}
            />
        ),
    },
    ...deposits.map((deposit) => ({
        id: getDepositTabId(deposit.timeStart),
        item: (
            <DepositsSummary
                turnOffRouting={turnOffRouting}
                id={getUrl(ROUTES.BUY_EGG_DEPOSIT, { id: deposit.timeStart.toString() })}
                activeId={activeId}
                onClick={onClick}
                deposit={deposit}
            />
        ),
    })),
];

export const getDetails = (
    deposits: IPaymentLog[],
    setActiveId: Dispatch<SetStateAction<string>>,
    turnOffRouting?: boolean,
    cryptoTabInitialValue?: ProviderProps,
    isHuntDuck?: boolean,
): Details => ({
    [ROUTES.BUY_EGG]: (
        <BuyWithCryptoContent
            props={{ turnOffRouting, setActiveId, isHuntDuck }}
            providerProps={cryptoTabInitialValue}
        />
    ),
    [ROUTES.BUY_EGG_EXCHANGES]: <ExchangeContent />,
    [ROUTES.BUY_EGG_DEPOSIT]: <BuyWithCryptoContent props={{ turnOffRouting, setActiveId, isHuntDuck }} />,
    ...deposits.reduce(
        (acc, { timeStart, price, currency, status, receivedAmount }) => ({
            ...acc,
            [getDepositTabId(timeStart)]: (
                <BuyWithCryptoContent
                    props={{ turnOffRouting, setActiveId, isHuntDuck }}
                    providerProps={{
                        initialStep:
                            status === IPaymentLogStatus.fundsSent
                                ? BuyCryptoStepsEnum.EXPECTATION
                                : BuyCryptoStepsEnum.RECEIVED,
                        initialDepositTimeStart: timeStart,
                        initialReceivedAmount: receivedAmount,
                        initialExchangeData: {
                            eggsCount: 0,
                            cryptoCount: roundAmount(
                                price / DECIMALS[ASSETS_BIMAP.getByValue(currency) ?? 'WAVES'],
                                ASSETS_BIMAP.getByValue(currency) ?? 'WAVES',
                            ),
                            cryptoType: ASSETS_BIMAP.getByValue(currency) ?? 'WAVES',
                            balance: 0,
                        },
                    }}
                />
            ),
        }),
        {},
    ),
});
