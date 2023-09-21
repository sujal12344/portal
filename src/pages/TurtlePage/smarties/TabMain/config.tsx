import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import i18n from 'i18next';
import dayjs from 'dayjs';
import { generatePath } from 'react-router-dom';

import { ITurtlesDetails } from '$shared/types';

import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { Props as ButtonProps } from '$/components/common/Button';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';
import { ETurtleTabs } from '$/types/turtle';
import { getPrice } from '$/utils/ducks';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';
import icoFarming from '../../../DuckPage/smarties/TabMain/img/farming.svg';
import icoSend from '../../../DuckPage/smarties/TabMain/img/send.svg';
import icoTrade from '../../../DuckPage/smarties/TabMain/img/trade.svg';
import icoRebirth from './img/rebirth.svg';
import st from './TabMain.module.scss';

interface IGetActions {
    isOwnedByCurrentAddress: boolean;
    data: ITurtlesDetails;
    marketPrice: number;
    nftId: string;
    t: TFunction;
}

type TGetActions = Array<{
    color?: ButtonProps['color'];
    hidden: boolean;
    href: string;
    icon: string;
    id: string;
    info?: string;
    mod?: string;
    iconClassName?: string;
    title: string | ReactNode;
    subtitle?: string | ReactNode;
}>;

export const getActions = ({ isOwnedByCurrentAddress, data, nftId, t, marketPrice }: IGetActions): TGetActions => {
    const { onFarming = false, eggProduction, onSale = false } = data;
    return [
        {
            id: 'farming',
            color: 'yellow',
            hidden: onFarming,
            href: getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.FARMING }),
            icon: icoFarming,
            title: (
                <Trans
                    i18nKey="turtlepage.main_tab.actions.farming"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ value: eggProduction }}
                />
            ),
        },

        {
            id: 'trade',
            hidden: !isOwnedByCurrentAddress || onSale,
            href: getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.TRADE }),
            icon: icoTrade,
            mod: st.btnTrade,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.trade"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ price: getPrice(marketPrice, false) }}
                />
            ),
        },
        {
            id: 'rebirth',
            hidden: false,
            href: getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.REBIRTH }),
            icon: icoRebirth,
            mod: st.btnRebirth,
            title: t('duckpage.main_tab.actions.rebirth'),
        },
        {
            id: 'send',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.SEND }),
            icon: icoSend,
            mod: st.btnSend,
            title: t('duckpage.main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: ITurtlesDetails;
    t: TFunction;
    i18n: i18n;
};

export const getStatistics = ({ data, t, i18n: { language } }: IGetStatistics): StatisticsProps['items'] => {
    const { issueTimestamp, owner = '', name } = data;
    const createdDate = new Date(issueTimestamp);

    return [
        {
            title: t('duckpage.main_tab.stats.owner'),
            value: (
                <ExternalLink className={st.link} href={generatePath(ROUTES.FARM, { address: owner })}>
                    {owner}
                </ExternalLink>
            ),
        },
        {
            title: t('duckpage.main_tab.stats.hatchDate'),
            value: dayjs(createdDate).locale(language).format('lll'),
        },
        {
            title: t('duckpage.main_tab.stats.genotype'),
            value: name,
        },
    ];
};
