import { TFunction } from 'react-i18next';

import { IMutantDetails } from '$shared/types';

import { TSwalOptions } from '$/types/swal';
import { getPrice } from '$/utils/ducks';

import { IProps as StatisticsProps } from '../../components/Statistics';

interface IGetStatistics {
    isOwnedByCurrentAddress: boolean;
    bidsCount: number;
    data: IMutantDetails;
    highestBidValue: string;
    t: TFunction;
}

export const getStatistics = (params: IGetStatistics): StatisticsProps['items'] => {
    const {
        data: { auction },
        highestBidValue,
        t,
    } = params;

    return [
        {
            title: t('duckpage.main_tab.on_sale.statistics.initial_price'),
            value: getPrice(auction?.startPrice, auction?.eggSell),
        },
        {
            title: t('duckpage.main_tab.on_sale.statistics.buyout_price'),
            value: getPrice(auction?.instantPrice, auction?.eggSell),
        },
        {
            title: t('duckpage.main_tab.on_sale.statistics.highest_bid'),
            value: highestBidValue,
        },
    ];
};

export const getCancelOptions = (t: TFunction): TSwalOptions => ({
    title: t('common.are_you_sure'),
    text: t('duckpage.confirm_auction_cancel'),
    icon: 'info',
    buttons: {
        cancel: {
            text: t('common.cancel'),
            value: null,
            visible: true,
            className: '',
            closeModal: true,
        },
        confirm: {
            text: t('duckpage.confirm_auction_cancel_btn'),
            value: true,
            visible: true,
            className: 'bg-success',
            closeModal: false,
        },
    },
});

export const getCanceledOptions = (t: TFunction): TSwalOptions => ({
    text: t('duckpage.auction.canceled'),
    buttons: {
        cancel: t('common.cancel'),
    },
});
