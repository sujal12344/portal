import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import { sleep } from '$shared/utils';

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
import useClaim from '../../hooks/useClaim';

const Statistics: FC = () => {
    const { t } = useTranslation();
    const { isAuth } = useAuth();

    const {
        liquidity,
        balances,
        userShare,
        refetch,
        availableToClaim,
        alreadyClaimed,
        userIndexStacked,
        dailyRevenue,
        dailyVolume,
        monthlyVolume,
    } = useAMMStats();
    const { deposit } = useDeposit();
    const { withdraw } = useWithdraw();
    const { claim } = useClaim();

    const onWithdraw = useEffectiveCallback(async (amount) => {
        await withdraw(amount);
        await sleep(3000);
        refetch();
    });

    const onDeposit = useEffectiveCallback(async (payments) => {
        await deposit(payments);
        await sleep(3000);
        refetch();
    });

    const onClaim = useEffectiveCallback(async () => {
        await claim();
        await sleep(3000);
        refetch();
    });

    return (
        <div className={st.container}>
            <div className={st.totals}>
                <TotalItem title={t('pool.total_item.liquidity')} value={`$ ${liquidity.toFixed(2)}`} />
                <TotalItem title={t('pool.total_item.volume')} value={`$ ${dailyVolume.toFixed(2)}`} />
                <TotalItem title={t('pool.total_item.fees')} value={`$ ${dailyRevenue.toFixed(2)}`} />
                <TotalItem
                    title={t('pool.total_item.APY')}
                    value={`${((dailyRevenue / liquidity) * 365 * 100).toFixed(2)}%`}
                />
            </div>
            <div className={st.main}>
                <Chart volumeData={monthlyVolume} />
                <MyPoolBalance
                    balances={balances}
                    share={userShare}
                    shareValue={liquidity * userShare}
                    onWithdraw={onWithdraw}
                    onDeposit={onDeposit}
                    disabled={!isAuth}
                    userIndexStacked={userIndexStacked}
                />
            </div>
            <div className={st.main}>
                <PoolComposition balances={balances} />
                <LPReward
                    availableToClaim={availableToClaim}
                    alreadyClaimed={alreadyClaimed}
                    onClaim={onClaim}
                    disabled={!isAuth}
                />
            </div>
        </div>
    );
};

export default Statistics;
