import { TFunction, Trans } from 'react-i18next';

import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import { getToClaim } from '$/utils/ducks';
import getWavesExplorerLink from '$/utils/links';

import { IProps as StatisticsProps } from '../../components/Statistics';

export const getStatistics = ({
    data,
    t,
}: {
    data: IDuckDetailsV2 & IDuckDetailsLocked;
    t: TFunction;
}): StatisticsProps['items'] => {
    const { farmingParams, farmingPower = 0 } = data || {};

    return [
        {
            title: t('main_tab.on_farming.statistics.farming_power'),
            value: `${farmingPower || 0} Farming Power`,
        },
        {
            title: t('main_tab.on_farming.statistics.total_claimed'),
            value: `${(farmingParams?.claimed ? farmingParams.claimed / 1e8 : 0).toFixed(4)} EGG`,
        },
        {
            title: t('main_tab.on_farming.statistics.to_be_claimed'),
            value: `${(getToClaim(farmingParams?.toClaim) / 1e6).toFixed(4)} EGG`,
        },
        {
            title: t('main_tab.on_farming.statistics.estimated_earning'),
            value:
                farmingParams && farmingParams.globalFarmingPower
                    ? `~${(((40 * 30.4) / farmingParams.globalFarmingPower) * farmingPower).toFixed(4)} EGG`
                    : `0 EGG`,
        },
    ];
};

interface IGetSuccessClaimMessage {
    transaction: ITransactions;
    t: TFunction;
}

export const getSuccessClaimMessage = ({ transaction, t }: IGetSuccessClaimMessage): TSwalOptions => ({
    title: `Hooray!`,
    html: (
        <div>
            {t('main_tab.on_farming.successfully_claimed', { asset: 'EGGs' })}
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
