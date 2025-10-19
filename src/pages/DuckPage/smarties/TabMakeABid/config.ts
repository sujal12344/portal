import { TFunction } from 'react-i18next';

import { getPrice } from '$/utils/ducks';

import { IProps as StatisticsProps } from '../../components/Statistics';

interface IGetStatisticsItems {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data: any;
    eggBalance: eggint | undefined;
    highestBidValue: string;
    wavesBalance: wavesint | undefined;
    t: TFunction;
}

const getStatisticsItems = (params: IGetStatisticsItems): StatisticsProps['items'] => {
    const { data, eggBalance = 0, highestBidValue, wavesBalance = 0, t } = params;
    const { eggSell = false, startPrice = 0 } = data || {};

    return [
        {
            title: t('main_tab.on_sale.statistics.highest_bid'),
            value: highestBidValue,
        },
        {
            title: t('main_tab.on_sale.statistics.initial_price'),
            value: getPrice(startPrice, eggSell),
        },
        {
            title: t('buy_perch.your_balance', { ns: 'PortfolioPage' }),
            value: getPrice(eggSell ? eggBalance : wavesBalance, eggSell),
        },
        {
            title: t('common.transaction_fee', { ns: 'translations' }),
            value: '0.005 WAVES',
        },
    ];
};

export default getStatisticsItems;
