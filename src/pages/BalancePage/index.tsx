import { FC } from 'react';

import cn from './BalancePage.module.scss';
import CollectiveFarmsBalances from './CollectiveFarmsBalances';
import TokenBalanceItem from './TokenBalanceItem';
import TokenBalancePeteItem from './TokenBalancePeteItem';

const BalancePage: FC = () => (
    <div className={cn.container}>
        <TokenBalanceItem assetName="EGG" />
        <TokenBalanceItem assetName="WAVES" />
        <TokenBalanceItem assetName="SPICE" />
        <TokenBalanceItem assetName="USDT" />
        <TokenBalancePeteItem assetName="PETE" />
        <TokenBalanceItem assetName="PUZZLE" />

        <CollectiveFarmsBalances />
    </div>
);

export default BalancePage;
