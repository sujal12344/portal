import React, { FC } from 'react';

import TokenBalanceItem from './TokenBalanceItem';
import CollectiveFarmsBalances from './CollectiveFarmsBalances';
import cn from './BalancePage.module.scss';
import TokenBalancePeteItem from './TokenBalancePeteItem';

const BalancePage: FC = () => (
    <div className={cn.container}>
        <TokenBalanceItem assetName="EGG" />
        <TokenBalanceItem assetName="WAVES" />
        <TokenBalanceItem assetName="SPICE" />
        <TokenBalanceItem assetName="XTN" />
        <TokenBalanceItem assetName="USDT" />
        <TokenBalancePeteItem assetName="PETE" />

        <CollectiveFarmsBalances />
    </div>
);

export default BalancePage;
