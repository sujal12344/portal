import { FC, useState } from 'react';
import { Trans } from 'react-i18next';

import pool from '$/assets/sprite/pool.svg';
import Icon from '$/components/common/Icon';
import Button from '$/components/common/Button';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useAuth from '$/hooks/useAuth';

import TradeModal from '../TradeModal';
import st from './Header.module.css';
import BuyWithCryptoProvider from '../../provider';

const Header: FC = () => {
    const { isAuth } = useAuth();

    const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
    const handleTradeButtonClick = useEffectiveCallback(() => {
        setIsTradeModalOpen(true);
    });

    return (
        <>
            <div className={st.header}>
                <div className={st.right}>
                    <Icon className={st.icon} item={pool} />
                    <h3 className={st.text}>EGG / SPICE / Waves</h3>
                </div>
                <Button className={st.button} color="yellow" onClick={handleTradeButtonClick} disabled={!isAuth}>
                    <Trans i18nKey="pool.header.trade" />
                </Button>
            </div>
            <BuyWithCryptoProvider>
                <TradeModal isOpen={isTradeModalOpen} setIsOpen={setIsTradeModalOpen} />
            </BuyWithCryptoProvider>
        </>
    );
};

export default Header;
