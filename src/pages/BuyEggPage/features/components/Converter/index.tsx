import { useState, ChangeEvent, MouseEvent, useCallback } from 'react';
import cn from 'classnames';
import { useTranslation } from 'react-i18next';

import eggIco from '$/assets/svg/egg.svg';

import { ExchangeData } from '../../types';
import CryptoInput from './CryptoInput';
import CryptoDropdown, { Option } from './CryptoDropdown';
import getExchangeRate from './utils';
import st from './Converter.module.scss';
import CryptoCurrency from './CryptoCurrency';

interface Props {
    className?: string;
    options: Option[];
    pendingOptions: boolean;
    activeOption?: Option;
    currentValue: ExchangeData;
    onExchangeSelected: (value: ExchangeData) => void;
}

const Converter = ({
    onExchangeSelected,
    currentValue,
    className,
    options,
    pendingOptions,
    activeOption,
}: Props): JSX.Element => {
    const { t } = useTranslation();
    const [eggsCount, setEggsCount] = useState<string | number>(currentValue.eggsCount || 0);

    const handleChange = useCallback(
        ({ currentTarget: { value } }: ChangeEvent<HTMLInputElement>) => {
            setEggsCount(Number(value) || value);
            onExchangeSelected({ ...currentValue, eggsCount: Number(value), balance: activeOption?.balance ?? 0 });
        },
        [activeOption?.balance, currentValue, onExchangeSelected],
    );

    const handleDropdownChange = useCallback(
        ({ currentTarget: { value } }: MouseEvent<HTMLButtonElement>) => {
            const newActiveOption = options.find(({ type }) => type === value);

            if (newActiveOption) {
                onExchangeSelected({
                    ...currentValue,
                    cryptoType: newActiveOption.type,
                    balance: newActiveOption.balance,
                });
            }
        },
        [currentValue, onExchangeSelected, options],
    );

    return (
        <div className={className}>
            <div className={st.lineWrapper}>
                <CryptoInput
                    isEditable
                    isSelectOnClick
                    label={t('buy_egg.steps.set_exchange_data.labels.buy')}
                    count={eggsCount}
                    onChange={handleChange}
                    className={st.input}
                />

                <CryptoCurrency className={st.currency} cover={eggIco} crypto="EGG" />
            </div>

            <p className={cn(st.exchangeRate, { [st.visible]: Boolean(currentValue.eggsCount) })}>
                1 EGG = {getExchangeRate(currentValue)} {currentValue.cryptoType}
            </p>

            <div className={st.lineWrapper}>
                <CryptoInput
                    className={st.input}
                    label={t('buy_egg.steps.set_exchange_data.labels.for')}
                    count={currentValue.cryptoCount}
                />

                <CryptoDropdown
                    className={st.currency}
                    activeOption={activeOption}
                    activeCryptoType={currentValue.cryptoType}
                    onChange={handleDropdownChange}
                    options={options}
                    pendingOptions={pendingOptions}
                />
            </div>
        </div>
    );
};

export default Converter;
