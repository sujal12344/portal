import { ComponentProps, useCallback, useEffect, useMemo } from 'react';

import { getAssetID } from '$shared/domain/constants';
import { roundAmount } from '$shared/domain/amounts';

import pricesBalanceService from '$/services/api/prices-and-balance';

import Converter from '../../components/Converter';
import { useBuyWithCrypto } from '../../context';
import { ExchangeData } from '../../types';
import { useConverterOptions } from './hooks';

type Props = Pick<ComponentProps<typeof Converter>, 'className'>;

const BuyEggConverter = ({ className }: Props): JSX.Element => {
    const { pending, options } = useConverterOptions();
    const { exchangeData, setExchangeData } = useBuyWithCrypto();

    const activeOption = useMemo(
        () => options.find(({ type }) => type === exchangeData.cryptoType),
        [exchangeData.cryptoType, options],
    );

    const handleExchangeSelected = useCallback(
        (data: ExchangeData) => {
            pricesBalanceService
                .getEggToAssetPrice(data.eggsCount, getAssetID(data.cryptoType))
                .then((exchangeRate) => {
                    setExchangeData({
                        ...data,
                        cryptoCount: roundAmount(exchangeRate * data.eggsCount, data.cryptoType),
                    });
                });
        },
        [setExchangeData],
    );

    useEffect(() => {
        handleExchangeSelected(exchangeData);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <Converter
            className={className}
            activeOption={activeOption}
            currentValue={exchangeData}
            options={options}
            pendingOptions={pending}
            onExchangeSelected={handleExchangeSelected}
        />
    );
};

export default BuyEggConverter;
