import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { useAMMStats } from '../../hooks/useAMMStats';
import useDeposit from '../../hooks/useDeposit';
import useWithdraw from '../../hooks/useWithdraw';
import Chart from './Chart';
import LPReward from './LPReward';
import MyPoolBalance from './MyPoolBalance';
import PoolComposition from './PoolComposition';
import st from './Statistics.module.css';
import TotalItem from './TotalItem';

const Statistics: FC = () => {
    const { t } = useTranslation();
    const { isAuth } = useAuth();

    const { liquidity, balances, userShare, refetch } = useAMMStats();
    const { deposit } = useDeposit();
    const { withdraw } = useWithdraw();

    const onWithdraw = useEffectiveCallback(async (amount) => {
        await withdraw(amount);
        refetch();
    });

    const onDeposit = useEffectiveCallback(async (payments) => {
        await deposit(payments);
        refetch();
    });

    return (
        <div className={st.container}>
            <div className={st.totals}>
                <TotalItem title={t('pool.total_item.liquidity')} value={`$ ${liquidity.toFixed(2)}`} />
                <TotalItem title={t('pool.total_item.volume')} value="-" />
                <TotalItem title={t('pool.total_item.fees')} value="-" />
                <TotalItem title={t('pool.total_item.APY')} value="-" />
            </div>
            <div className={st.main}>
                <Chart />
                <MyPoolBalance
                    balances={balances}
                    share={userShare}
                    shareValue={liquidity * userShare}
                    onWithdraw={onWithdraw}
                    onDeposit={onDeposit}
                    disabled={!isAuth}
                />
            </div>
            <div className={st.main}>
                <PoolComposition balances={balances} />
                <LPReward disabled={!isAuth} />
            </div>
        </div>
    );
};

export default Statistics;
