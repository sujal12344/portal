import { TFunction, Trans } from 'react-i18next';

import { AllAnimalProps, AnimalCalls, AnimalType } from '$shared/types/animals';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import getWavesExplorerLink from '$/utils/links';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';

export const getStatistics = ({ data, t }: { data: AllAnimalProps; t: TFunction }): StatisticsProps['items'] => {
    const farmingPower = data.farmingPower;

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
    animalType: AnimalType;
}

export const getSuccessClaimMessage = ({ transaction, t, animalType }: IGetSuccessClaimMessage): TSwalOptions => {
    return {
        title: `Hooray!`,
        html: (
            <div>
                {t('main_tab.on_farming.successfully_claimed', { asset: AnimalCalls[animalType].farmingAsset })}
                <br />
                <a href={getWavesExplorerLink(transaction.id)} target="_blank" rel="noreferrer">
                    <Trans i18nKey="transaction_link" ns="PortfolioPage" />
                </a>
            </div>
        ),
        type: 'success',
        icon: 'success',
        confirmButtonText: t('common.close'),
    };
};
