import { TFunction, Trans } from 'react-i18next';

import { IDuckDetailsLocked } from '$shared/types/ducks';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import { getToClaim } from '$/utils/ducks';
import getWavesExplorerLink from '$/utils/links';

import { IProps as StatisticsProps } from '../../components/Statistics';

export const getStatistics = ({ data, t }: { data: IDuckDetailsLocked; t: TFunction }): StatisticsProps['items'] => {
    const { veggFarmingParams, veggFarmingPower, mantleBoost, mantleLevel } = data || {};

    // Calculate base and boosted farming power
    const baseFarmingPower = veggFarmingPower || 0;
    const currentMantleBoost = mantleBoost || 1;
    const boostedFarmingPower = Math.round(baseFarmingPower * currentMantleBoost);

    const baseStats = [
        {
            title: t('main_tab.on_farming.statistics.farming_power'),
            value:
                currentMantleBoost > 1
                    ? `${boostedFarmingPower} FP (${baseFarmingPower} base + ${boostedFarmingPower - baseFarmingPower} boost)`
                    : `${baseFarmingPower}`,
        },
        {
            title: t('main_tab.on_farming.statistics.total_claimed'),
            value: `${(veggFarmingParams?.claimed || 0) / 1e8} VEGG`,
        },
        {
            title: t('main_tab.on_farming.statistics.to_be_claimed'),
            value: `${(getToClaim(veggFarmingParams?.toClaim) / 1e6).toFixed(4)} VEGG`,
        },
    ];

    // Add mantle boost statistics if available
    if (mantleBoost && mantleBoost > 1) {
        const boostPercentage = ((mantleBoost - 1) * 100).toFixed(1);
        baseStats.push({
            title: t('main_tab.on_farming.statistics.mantle_boost'),
            value: `+${boostPercentage}% (Level ${mantleLevel || 0})`,
        });
    }

    return baseStats;
};

interface IGetSuccessClaimMessage {
    transaction: ITransactions;
    t: TFunction;
}

export const getSuccessClaimMessage = ({ transaction, t }: IGetSuccessClaimMessage): TSwalOptions => ({
    title: `Hooray!`,
    html: (
        <div>
            {t('main_tab.on_farming.successfully_claimed', { asset: 'vEGGs' })}
            <br />
            <a href={getWavesExplorerLink(transaction.id)} target="_blank" rel="noreferrer">
                <Trans i18nKey="transaction_link" ns="PortfolioPage" />
            </a>
        </div>
    ),
    type: 'success',
    icon: 'success',
    confirmButtonText: t('common.close'),
});
