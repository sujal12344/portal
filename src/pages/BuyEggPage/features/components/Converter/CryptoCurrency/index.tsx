import cn from 'classnames';

import { isNotVoid } from '$shared/utils';

import st from './CryptoCurrency.module.scss';

interface Props {
    className?: string;
    cryptoTypeClassName?: string;
    cover?: string;
    crypto?: string;
    balance?: number;
    isActive?: boolean;
}

const CryptoCurrency = ({ className, cryptoTypeClassName, cover, crypto, balance, isActive }: Props): JSX.Element => (
    <div
        className={cn(
            st.container,
            { [st.active]: isActive, 'xmas-cryptocurrency-container-button': isActive },
            className,
        )}
    >
        <div className={cn(st.imgWrapper, { [st.visible]: Boolean(cover) })}>
            <img className={st.img} src={cover} alt="" />
        </div>

        <div className={cn(st.content, { [st.visible]: Boolean(crypto) })}>
            <p className={cn(st.crypto, cryptoTypeClassName)}>{crypto}</p>

            {isNotVoid(balance) && <p className={st.balance}>Balance: {balance}</p>}
        </div>
    </div>
);

export default CryptoCurrency;
