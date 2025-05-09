/* eslint-disable react-hooks/exhaustive-deps */
import { FC, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { sleep } from '$shared/utils';

import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

import { BuyWithCryptoContext } from '../../context';
import { useAMMStats } from '../../hooks/useAMMStats';
import useClaim from '../../hooks/useClaim';
import useDeposit from '../../hooks/useDeposit';
import useWithdraw from '../../hooks/useWithdraw';
import Chart from './Chart';
import LPReward from './LPReward';
import MyPoolBalance from './MyPoolBalance';
import PoolComposition from './PoolComposition';
import st from './Statistics.module.css';
import TotalItem from './TotalItem';

const Statistics: FC = () => {
    const { selectedPool, detailsAssets } = useContext(BuyWithCryptoContext);
    const { t } = useTranslation();
    const { isAuth } = useAuth();

    const {
        liquidity,
        balances,
        userShare,
        refetch,
        availableToClaim,
        availableToClaimByAsset,
        alreadyClaimed,
        alreadyClaimedByAsset,
        userIndexStacked,
        dailyRevenue,
        dailyVolume,
        monthlyVolume,
    } = useAMMStats({ pool: selectedPool, detailsAssets });

    const { deposit } = useDeposit();
    const { withdraw } = useWithdraw();
    const { claim } = useClaim();

    const onWithdraw = useEffectiveCallback(async (amount) => {
        if (selectedPool) {
            await withdraw(amount, selectedPool.address);
            await sleep(3000);
            refetch();
        }
    });

    const onDeposit = useEffectiveCallback(async (payments) => {
        if (selectedPool) {
            await deposit(payments, selectedPool.address);
            await sleep(3000);
            refetch();
        }
    });

    const onClaim = useEffectiveCallback(async () => {
        if (selectedPool) {
            await claim(selectedPool.address);
            await sleep(3000);
            refetch();
        }
    });

    useEffect(() => {
        refetch();
    }, [selectedPool, detailsAssets]);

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
                    availableToClaimByAsset={availableToClaimByAsset}
                    alreadyClaimed={alreadyClaimed}
                    alreadyClaimedByAsset={alreadyClaimedByAsset}
                    onClaim={onClaim}
                    disabled={!isAuth}
                />
            </div>
        </div>
    );
};

export default Statistics;
