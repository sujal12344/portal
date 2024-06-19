import React, { useState } from 'react';

import type { Assets } from '$shared/constants';
import { getAssetID } from '$shared/domain/constants';

import BalanceItemTemplate from './BalanceItemTemplate';
import TokenBalanceItemControls from './TokenBalanceItemControls';
import { useBalance, useIsMobile } from './hooks';
import classes from './BalancePage.module.scss';
import LeaseTransaction from './LeaseComponet/LeaseTransaction';

interface Props {
    assetName: keyof Assets;
}

const EGG_ASSET_ID = getAssetID('EGG');

const TokenBalanceItem = ({ assetName }: Props): JSX.Element => {
    const { data, isFetching } = useBalance(assetName);
    const { balance, title, price, assetId, cover } = data ?? { title: '', balance: 0, price: 0 };
    const isMobile = useIsMobile();

    const isEgg = assetId === EGG_ASSET_ID;
    const isWaves = assetId === null || assetId === 'WAVES';

    const mainControls = <TokenBalanceItemControls isWaves={isWaves} isEgg={isEgg} />;

    const [isHovered, setIsHovered] = useState(false);

    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    return (
        <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
            <BalanceItemTemplate
                title={title}
                cover={cover}
                balance={balance}
                price={price}
                mainControls={!isMobile && mainControls}
                isLoading={isFetching}
            >
                {isMobile && <div className={classes.mobileControls}>{mainControls}</div>}

                {isWaves && isHovered && (
                    <div className={classes.lease}>
                        <LeaseTransaction balance={balance} cover={cover} />{' '}
                    </div>
                )}
            </BalanceItemTemplate>
        </div>
    );
};

export default TokenBalanceItem;
