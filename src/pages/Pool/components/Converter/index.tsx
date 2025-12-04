import cn from 'classnames';
import { ChangeEvent, MouseEvent, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Assets } from '$shared/constants/assets';

import CryptoDropdown from '$/pages/BuyEggPage/features/components/Converter/CryptoDropdown';
import CryptoInput from '$/pages/BuyEggPage/features/components/Converter/CryptoInput';

import { TradeData } from '../../types';
import getExchangeRate from '../../utils';
import st from './Converter.module.scss';

export type Option = {
    type: keyof Assets;
    cover: string;
    balance: number;
    exchangeValue?: string;
    assetId: string;
};

interface Props {
    className?: string;
    options: Option[];
    pendingOptions: boolean;
    activeFromOption?: Option;
    activeToOption?: Option;
    currentValue: TradeData;
    onExchangeFromSelected: (value: TradeData) => void;
    onExchangeToSelected: (value: TradeData) => void;
}

const Converter = ({
    onExchangeFromSelected,
    onExchangeToSelected,
    currentValue,
    className,
    options,
    pendingOptions,
    activeFromOption,
    activeToOption,
}: Props): JSX.Element => {
    const { t } = useTranslation('PoolPage');
    const [fromCount, setFromCount] = useState<string | number>(currentValue.fromCount || 0);

    const handleChange = useCallback(
        ({ currentTarget: { value } }: ChangeEvent<HTMLInputElement>) => {
            setFromCount(Number(value) || value);
            onExchangeFromSelected({
                ...currentValue,
                fromCount: Number(value),
                balance: activeFromOption?.balance ?? 0,
            });
        },
        [activeFromOption?.balance, currentValue, onExchangeFromSelected],
    );

    const handleFromDropdownChange = useCallback(
        ({ currentTarget: { value } }: MouseEvent<HTMLButtonElement>) => {
            const newActiveOption = options.find(({ type }) => type === value);

            if (newActiveOption) {
                onExchangeFromSelected({
                    ...currentValue,
                    cryptoFrom: newActiveOption.type,
                    balance: newActiveOption.balance,
                });
            }
        },
        [currentValue, onExchangeFromSelected, options],
    );

    const handleToDropdownChange = useCallback(
        ({ currentTarget: { value } }: MouseEvent<HTMLButtonElement>) => {
            const newActiveOption = options.find(({ type }) => type === value);

            if (newActiveOption) {
                onExchangeToSelected({
                    ...currentValue,
                    cryptoTo: newActiveOption.type,
                    balance: newActiveOption.balance,
                });
            }
        },
        [currentValue, onExchangeToSelected, options],
    );

    const handleSetMax = useCallback(() => {
        setFromCount(activeFromOption?.balance ?? 1);
        onExchangeFromSelected({
            ...currentValue,
            fromCount: Number(activeFromOption?.balance),
        });
    }, [activeFromOption?.balance, currentValue, onExchangeFromSelected]);

    useEffect(() => {
        onExchangeFromSelected({
            ...currentValue,
            balance: Number(activeFromOption?.balance),
        });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className={className}>
            <div className={`${st.lineWrapper} xmas-bg-dark`}>
                <CryptoInput
                    isEditable
                    isSelectOnClick
                    label={t('trade_modal.fromLabel')}
                    count={fromCount}
                    onChange={handleChange}
                    className={st.input}
                    suffix={
                        <button type="button" onClick={handleSetMax} className={`${st.max} xmas-bg-light`}>
                            MAX
                        </button>
                    }
                />

                <CryptoDropdown
                    className={st.currency}
                    activeOption={activeFromOption}
                    activeCryptoType={currentValue.cryptoFrom}
                    onChange={handleFromDropdownChange}
                    options={options}
                    pendingOptions={pendingOptions}
                    filterBy={currentValue.cryptoTo}
                />
            </div>

            <p className={cn(st.exchangeRate, 'xmas-color-white', { [st.visible]: Boolean(currentValue.fromCount) })}>
                1 {currentValue.cryptoFrom} = {getExchangeRate(currentValue)} {currentValue.cryptoTo}
            </p>

            <div className={`${st.lineWrapper} xmas-bg-dark`}>
                <CryptoInput
                    className={st.input}
                    label={t('trade_modal.toLabel')}
                    count={currentValue.toCount.toFixed(4)}
                />

                <CryptoDropdown
                    className={st.currency}
                    activeOption={activeToOption}
                    activeCryptoType={currentValue.cryptoTo}
                    onChange={handleToDropdownChange}
                    options={options}
                    pendingOptions={pendingOptions}
                    filterBy={currentValue.cryptoFrom}
                />
            </div>
        </div>
    );
};

export default Converter;
