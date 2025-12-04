import { FC, useContext, useEffect, useState } from 'react';
import { Trans } from 'react-i18next';
import Button from '$/components/common/Button';
import Icon from '$/components/common/Icon';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { BuyWithCryptoContext } from '../../context';
import useAMMTokens from '../../hooks/useAMMTokens';
import useAssetsDetails from '../../hooks/useAssetsDetails';
import SelectPool from '../SelectPool/SelectPool';
import TradeModal from '../TradeModal';
import st from './Header.module.css';

const pool = '/img/assets/sprite/pool.svg';

const Header: FC = () => {
    const { isAuth } = useAuth();
    const { setSelectedPool, selectedPool, setDetailsAssets } = useContext(BuyWithCryptoContext);

    const AMMTokens = useAMMTokens();
    const AssetDetails = useAssetsDetails(
        AMMTokens.isSuccess ? AMMTokens.data.map((pool) => pool.details.tokens).flat() : [],
    );

    const [isTradeModalOpen, setIsTradeModalOpen] = useState(false);
    const handleTradeButtonClick = useEffectiveCallback(() => {
        setIsTradeModalOpen(true);
    });

    const [isSelectModalOpen, setIsSelectModalOpen] = useState(false);
    const handleSelectButtonClick = useEffectiveCallback(() => {
        setIsSelectModalOpen(true);
    });

    useEffect(() => {
        if (!selectedPool) {
            if (AMMTokens.isSuccess) setSelectedPool(AMMTokens.data[0].details);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [AMMTokens, AssetDetails, selectedPool]);

    useEffect(() => {
        if (AssetDetails.isSuccess && AssetDetails.data) {
            setDetailsAssets(AssetDetails.data);
        }
    }, [AssetDetails, setDetailsAssets]);

    return (
        <>
            <div className={st.header}>
                <div className={st.right}>
                    <Icon className={st.icon} item={pool} />
                    <h3 className={st.text}>{selectedPool?.name}</h3>
                </div>

                <Button
                    className={`${st.button} xmas-color-white`}
                    color="yellow"
                    onClick={handleSelectButtonClick}
                    disabled={!isAuth}
                >
                    <Trans ns="PoolPage" i18nKey="header.select" />
                </Button>

                <Button
                    className={`${st.button} xmas-color-white`}
                    color="yellow"
                    onClick={handleTradeButtonClick}
                    disabled={!isAuth}
                >
                    <Trans ns="PoolPage" i18nKey="header.trade" />
                </Button>
            </div>
            <TradeModal isOpen={isTradeModalOpen} setIsOpen={setIsTradeModalOpen} />
            {AMMTokens.isSuccess && (
                <SelectPool isOpen={isSelectModalOpen} setIsOpen={setIsSelectModalOpen} pools={AMMTokens.data} />
            )}
        </>
    );
};

export default Header;
