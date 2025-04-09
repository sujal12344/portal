import cn from 'classnames';
import { MouseEvent, useCallback, useEffect, useState } from 'react';
import useOnclickOutside from 'react-cool-onclickoutside';

import { Assets } from '$shared/constants';

import { scrollToSelector } from '$/utils/scrollFunctions';

import CryptoCurrency from '../CryptoCurrency';
import st from './CryptoDropdown.module.scss';

export type Option = {
    type: keyof Assets;
    cover: string;
    balance: number;
    exchangeValue?: string;
    assetId: string;
};

export type OptionWithAssetId = {
    assetId: string;
    type: keyof Assets;
    balance: number;
    cover: string;
};

interface Props {
    activeCryptoType: string;
    onChange: (e: MouseEvent<HTMLButtonElement>) => void;
    options: Option[];
    pendingOptions: boolean;
    activeOption?: Option;
    className?: string;
    filterBy?: string;
}

const CryptoDropdown = ({
    className,
    activeCryptoType,
    onChange,
    options,
    activeOption,
    pendingOptions,
    filterBy,
}: Props): JSX.Element => {
    const [isOpen, setOpen] = useState(false);

    const ref = useOnclickOutside(() => setOpen(false));

    const toggleOpen = useCallback(() => setOpen((value) => !value), []);

    const handleChoose = useCallback(
        (e: MouseEvent<HTMLButtonElement>) => {
            setOpen(false);
            onChange(e);
        },
        [onChange],
    );

    useEffect(() => {
        if (isOpen) {
            scrollToSelector({ selector: `#${options[options.length - 1].type}`, alignTo: 'bottom', offset: 20 });
        }
    }, [isOpen, options]);

    return (
        <div ref={ref} className={cn(st.container, { [st.open]: isOpen, [st.pending]: pendingOptions }, className)}>
            <button className={cn(st.selectedOption)} type="button" disabled={!options.length} onClick={toggleOpen}>
                <CryptoCurrency
                    cryptoTypeClassName={st.cryptoType}
                    cover={activeOption?.cover}
                    crypto={activeOption?.type}
                    balance={activeOption?.balance}
                />
            </button>

            <div className={st.options}>
                {options
                    .filter(({ type }) => type !== filterBy)
                    .map(({ type, balance, cover }) => (
                        <button
                            id={type}
                            className={st.option}
                            key={type}
                            type="button"
                            value={type}
                            onClick={handleChoose}
                        >
                            <CryptoCurrency
                                isActive={type === activeCryptoType}
                                cover={cover}
                                crypto={type}
                                balance={balance}
                            />
                        </button>
                    ))}
            </div>
        </div>
    );
};

export default CryptoDropdown;
