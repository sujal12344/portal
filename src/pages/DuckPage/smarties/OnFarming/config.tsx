import { TFunction } from 'react-i18next';

import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';

import { ITransactions } from '$/types';
import getWavesExplorerLink from '$/utils/links';
import { getToClaim } from '$/utils/ducks';
import { TSwalOptions } from '$/types/swal';

import { IProps as StatisticsProps } from '../../components/Statistics';

export const getStatistics = ({
    data,
    t,
}: {
    data: IDuckDetailsV2 & IDuckDetailsLocked;
    t: TFunction;
}): StatisticsProps['items'] => {
    const { farmingParams } = data || {};
    return [
        {
            title: t('duckpage.main_tab.on_farming.statistics.farming_power'),
            value: `${
                farmingParams?.estimatedFarmingPower !== undefined ? farmingParams?.estimatedFarmingPower.toFixed(2) : 0
            } Farming Power`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.total_claimed'),
            value: `${farmingParams?.claimed !== undefined ? farmingParams.claimed / 1e8 : 0 / 1e8} EGG`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.to_be_claimed'),
            value: `${(getToClaim(farmingParams?.toClaim) / 1e6).toFixed(4)} EGG`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.estimated_earning'),
            value: `~${
                farmingParams?.globalFarmingPower && farmingParams?.estimatedFarmingPower
                    ? (((40 * 30.4) / farmingParams.globalFarmingPower) * farmingParams.estimatedFarmingPower).toFixed(
                          4,
                      )
                    : 0
            } EGG`,
        },
    ];
};

interface IGetSuccessClaimMessage {
    transaction: ITransactions;
    t: TFunction;
}

export const getSuccessClaimMessage = ({ transaction, t }: IGetSuccessClaimMessage): TSwalOptions => ({
    title: `Hooray!`,
    content: (
        <div>
            {t('duckpage.farming.successfully_claimed_egg')}
            <br />
            <a href={getWavesExplorerLink(transaction.id)} target="_blank" rel="noreferrer">
                {t('portfolio.transaction_link')}
            </a>
        </div>
    ),
    type: 'success',
    icon: 'success',
    buttons: {
        confirm: {
            text: t('common.close'),
            value: true,
            visible: true,
            className: 'bg-success',
            closeModal: true,
        },
    },
});
