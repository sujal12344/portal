import { TFunction } from 'react-i18next';

import { ITurtlesDetails } from '$shared/types';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import getWavesExplorerLink from '$/utils/links';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';

export const getStatistics = ({ data, t }: { data: ITurtlesDetails; t: TFunction }): StatisticsProps['items'] => {
    const { farmingParams: { farmingPower = 0 } = {} } = data;

    return [
        {
            title: t('duckpage.main_tab.on_farming.statistics.farming_power'),
            value: `${farmingPower} SPICE/mo`,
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
