import dayjs from 'dayjs';
import i18n from 'i18next';
import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import { generatePath } from 'react-router-dom';

import { ITurtleDetailsLocked, ITurtleDetailsV2 } from '$shared/types/turtles';

import iconFarming from '$/assets/svg/turtles/turtle-farming.svg';
import iconRebirth from '$/assets/svg/turtles/turtle-rebirth.svg';
import { Props as ButtonProps } from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import ROUTES from '$/constants/routes';
import { ETurtleTabs } from '$/types/turtle';
import { getPrice } from '$/utils/ducks';
import getUrl from '$/utils/getUrl';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';
import iconSend from '../../../DuckPage/smarties/TabMain/img/send.svg';
import iconTrade from '../../../DuckPage/smarties/TabMain/img/trade.svg';
import st from './TabMain.module.scss';

interface IGetActions {
    isOwnedByCurrentAddress: boolean;
    data: ITurtleDetailsLocked;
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
            icon: iconFarming,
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
            icon: iconTrade,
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
            icon: iconRebirth,
            mod: st.btnRebirth,
            title: t('duckpage.main_tab.actions.rebirth'),
        },
        {
            id: 'send',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES.TURTLE, { nftId, tab: ETurtleTabs.SEND }),
            icon: iconSend,
            mod: st.btnSend,
            title: t('duckpage.main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: ITurtleDetailsV2;
    t: TFunction;
    i18n: i18n;
};

export const getStatistics = ({ data, t, i18n: { language } }: IGetStatistics): StatisticsProps['items'] => {
    const { createdAt, owner = '', name } = data;
    const createdDate = new Date(createdAt);

    return [
        {
            title: t('duckpage.main_tab.stats.owner'),
            value: (
                <ExternalLink
                    className={st.link}
                    href={generatePath(ROUTES.NEW_FARM, { address: owner, tab: 'all', page: null })}
                >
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
