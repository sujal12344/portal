import { TFunction } from 'react-i18next';

import { ITurtlesDetails } from '$shared/types';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import getWavesExplorerLink from '$/utils/links';
import { getToClaim } from '$/utils/ducks';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';

export const getStatistics = ({ data, t }: { data: ITurtlesDetails; t: TFunction }): StatisticsProps['items'] => {
    const { eggProduction, toClaim, farmingParams: { withdrawnAmount = 0 } = {} } = data;

    return [
        {
            title: t('duckpage.main_tab.on_farming.statistics.farming_power'),
            value: `${eggProduction} EGG/mo`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.total_claimed'),
            value: `${withdrawnAmount / 1e8} EGG`,
        },
        {
            title: t('duckpage.main_tab.on_farming.statistics.to_be_claimed'),
            value: `${getToClaim(toClaim)} EGG`,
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
