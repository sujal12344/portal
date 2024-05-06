/* eslint-disable @typescript-eslint/no-explicit-any */
import { SyntheticEvent } from 'react';
import { TFunction } from 'react-i18next';

import { ROUTES } from '$/constants';

import BuyEggAccordionSummary from './BuyEggAccordionSummary';
import BuyWithCryptoContent from './BuyWithCryptoContent';
import ExchangeContent from './ExchangeContent';
import { Details, Summary } from './types';
import { ProviderProps } from './features/context';
// import BANK_CARD_LINK from './features/constants';

export const getSummaries = (
    t: TFunction,
    activeId: string,
    onClick: (e: SyntheticEvent<any>) => void,
    turnOffRouting?: boolean,
): Summary[] => [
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
        id: ROUTES.POOL,
        item: (
            <BuyEggAccordionSummary
                turnOffRouting={turnOffRouting}
                id={ROUTES.POOL}
                href={ROUTES.POOL}
                activeId={activeId}
                onClick={onClick}
                title={t('buy_egg.buy_variants.buy_in_pool')}
            />
        ),
    },
];

export const getDetails = (cryptoTabInitialValue?: ProviderProps, isHuntDuck?: boolean): Details => ({
    [ROUTES.BUY_EGG]: <BuyWithCryptoContent props={{ isHuntDuck }} providerProps={cryptoTabInitialValue} />,
    [ROUTES.BUY_EGG_EXCHANGES]: <ExchangeContent />,
});
