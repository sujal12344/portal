import { TFunction, Trans } from 'react-i18next';

import { ITurtlesDetails } from '$shared/types';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import getWavesExplorerLink from '$/utils/links';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';

export const getStatistics = ({ data, t }: { data: ITurtlesDetails; t: TFunction }): StatisticsProps['items'] => {
    const { farmingParams: { farmingPower = 0 } = {} } = data;

    return [
        {
            title: t('main_tab.on_farming.statistics.farming_power'),
            value: `${farmingPower}`,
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
            {t('main_tab.on_farming.successfully_claimed_rewards')}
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
