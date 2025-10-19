import { TFunction } from 'react-i18next';

import { AuctionDetails } from '$shared/types';

import { TSwalOptions } from '$/types/swal';
import { getPrice } from '$/utils/ducks';

import { IProps as StatisticsProps } from '../../components/Statistics';

interface IGetStatistics {
    isOwnedByCurrentAddress: boolean;
    bidsCount: number;
    data: AuctionDetails | undefined;
    highestBidValue: string;
    t: TFunction;
}

export const getStatistics = (params: IGetStatistics): StatisticsProps['items'] => {
    const { data, highestBidValue, t } = params;
    return [
        {
            title: t('main_tab.on_sale.statistics.initial_price'),
            value: getPrice(data?.startPrice, data?.eggSell),
        },
        {
            title: t('main_tab.on_sale.statistics.buyout_price'),
            value: getPrice(data?.instantPrice, data?.eggSell),
        },
        {
            title: t('main_tab.on_sale.statistics.highest_bid'),
            value: highestBidValue,
        },
    ];
};

export const getCancelOptions = (t: TFunction): TSwalOptions => ({
    title: t('common.are_you_sure'),
    text: t('auction.confirm_auction_cancel', { ns: 'AnimalPage' }),
    icon: 'info',
    showCancelButton: true,
    cancelButtonText: t('common.cancel'),
    confirmButtonText: t('auction.confirm_auction_cancel_btn', { ns: 'AnimalPage' }),
    customClass: {
        confirmButton: 'bg-success',
        cancelButton: 'bg-danger',
    },
});

export const getCanceledOptions = (t: TFunction): TSwalOptions => ({
    text: t('auction.canceled'),
    cancelButtonText: t('common.cancel'),
});
