import React, { FC } from 'react';

import TokenBalanceItem from './TokenBalanceItem';
import CollectiveFarmsBalances from './CollectiveFarmsBalances';
import cn from './BalancePage.module.scss';

const BalancePage: FC = () => (
    <div className={cn.container}>
        <TokenBalanceItem assetName="EGG" />
        <TokenBalanceItem assetName="WAVES" />
        <TokenBalanceItem assetName="SPICE" />
        <TokenBalanceItem assetName="XTN" />
        <TokenBalanceItem assetName="USDT" />

        <CollectiveFarmsBalances />
    </div>
);

export default BalancePage;
