import { TFunction } from 'react-i18next';

import { IDuckDetailsLocked } from '$shared/types/ducks';

import { ITransactions } from '$/types';
import getWavesExplorerLink from '$/utils/links';
import { getToClaim } from '$/utils/ducks';
import { TSwalOptions } from '$/types/swal';

import { IProps as StatisticsProps } from '../../components/Statistics';

export const getStatistics = ({ data, t }: { data: IDuckDetailsLocked; t: TFunction }): StatisticsProps['items'] => {
    const { veggFarmingParams, veggFarmingPower } = data || {};
    return [
        {
            title: t('duckpage.main_tab.on_farming.statistics.farming_power'),
            value: `${veggFarmingPower || 0} Farming Power`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.total_claimed'),
            value: `${(veggFarmingParams?.claimed || 0) / 1e8} VEGG`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.to_be_claimed'),
            value: `${(getToClaim(veggFarmingParams?.toClaim) / 1e6).toFixed(4)} VEGG`,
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
            {t('duckpage.farming.successfully_claimed_vegg')}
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
