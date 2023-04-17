import type { CryptoCurrencyType, CurrencyType } from '$shared/types';

type CurrencyOptions = {
    fractionDigits?: number | [number] | [number | undefined, number];
    currencyDisplay?: 'symbol' | 'code' | 'name';
    useGrouping?: boolean;
};

export const formatCurrency = (
    num: number,
    currency: CurrencyType,
    { fractionDigits = 0, currencyDisplay, useGrouping }: CurrencyOptions = {},
): string => {
    const [minimumFractionDigits, maximumFractionDigits] =
        typeof fractionDigits === 'number' ? [fractionDigits, fractionDigits] : fractionDigits;

    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currencyDisplay,
        currency,
        minimumFractionDigits: num === 0 ? 0 : minimumFractionDigits,
        maximumFractionDigits: num === 0 ? 0 : maximumFractionDigits,
        useGrouping,
    }).format(num);
};

export const formatCryptoCurrency = (
    num: number,
    currency: CryptoCurrencyType,
    { currencyDisplay, useGrouping, fractionDigits }: CurrencyOptions = {},
): string => {
    const formatted = formatCurrency(num, 'USD', { currencyDisplay, useGrouping, fractionDigits })
        .replace('$', '')
        .trim();

    if (currencyDisplay === 'symbol') {
        return `${formatted} $${currency}`;
    }

    return `${formatted} ${currency}`;
};
