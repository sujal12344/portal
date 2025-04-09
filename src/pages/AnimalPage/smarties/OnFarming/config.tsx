import { TFunction } from 'react-i18next';

import { AllAnimalProps, AnimalType } from '$shared/types/animals';

import { ITransactions } from '$/types';
import { TSwalOptions } from '$/types/swal';
import getWavesExplorerLink from '$/utils/links';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';

export const getStatistics = ({ data, t }: { data: AllAnimalProps; t: TFunction }): StatisticsProps['items'] => {
    const farmingPower = data.farmingPower;

    return [
        {
            title: t('duckpage.main_tab.on_farming.statistics.farming_power'),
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
    const animalName = animalType.toLowerCase();
    return {
        title: `Hooray!`,
        html: (
            <div>
                {t(`${animalName}_page.main_tab.on_farming.successfully_claimed_asset`)}
                <br />
                <a href={getWavesExplorerLink(transaction.id)} target="_blank" rel="noreferrer">
                    {t('portfolio.transaction_link')}
                </a>
            </div>
        ),
        type: 'success',
        icon: 'success',
        confirmButtonText: t('common.close'),
    };
};
