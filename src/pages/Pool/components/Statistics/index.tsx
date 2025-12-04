/* eslint-disable react-hooks/exhaustive-deps */
import { FC, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import React, { useState } from 'react';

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
import st from './Statistics.module.scss';
import TotalItem from './TotalItem';

const Statistics: FC = () => {
    const { selectedPool, detailsAssets } = useContext(BuyWithCryptoContext);
    const { t } = useTranslation('PoolPage');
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
        annualVolume,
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

    // Estado para alternar entre anual e mensal
    const [chartType, setChartType] = useState<'annual' | 'monthly'>('monthly');

    // Fallback helpers
    const safeDisplay = (value: number, prefix = '$') => {
        if (isNaN(value)) return 'N/A';
        if (value === 0) return `${prefix}0.00`;
        return `${prefix}${value.toFixed(2)}`;
    };
    const safeAPY = (revenue: number, liq: number) => {
        if (liq === 0 || isNaN(revenue) || isNaN(liq)) return 'N/A';
        return `${((revenue / liq) * 365 * 100).toFixed(2)}%`;
    };

    return (
        <div className={st.container}>
            <div className={st.totals}>
                <TotalItem title={t('total_item.liquidity')} value={safeDisplay(liquidity)} />
                <TotalItem title={t('total_item.volume')} value={safeDisplay(dailyVolume)} />
                <TotalItem title={t('total_item.fees')} value={safeDisplay(dailyRevenue)} />
                <TotalItem title={t('total_item.APY')} value={safeAPY(dailyRevenue, liquidity)} />
            </div>
            <div className={`${st.main} xmas-color-white`}>
                <Chart volumeData={chartType === 'annual' ? annualVolume : monthlyVolume}>
                    <button
                        className={st.toggleButton}
                        onClick={() => setChartType(chartType === 'annual' ? 'monthly' : 'annual')}
                    >
                        {t(chartType === 'annual' ? 'pool.chart_button.show_annual' : 'pool.chart_button.show_monthly')}
                    </button>
                </Chart>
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
            <div className={`${st.main} xmas-color-white`}>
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
