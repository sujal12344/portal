import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import i18n from 'i18next';
import dayjs from 'dayjs';
import { generatePath } from 'react-router-dom';

import { IDuckDetails } from '$shared/types';

import getUrl from '$/utils/getUrl';
import { checkDuckHunt, checkMetaRace, getPrice } from '$/utils/ducks';
import ROUTES from '$/constants/routes';
import { EDuckTabs } from '$/types/duck';
import { Props as ButtonProps } from '$/components/common/Button';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';

import { IProps as StatisticsProps } from '../../components/Statistics';
import icoHunt from './img/hunt.svg';
import icoFarming from './img/farming.svg';
import icoVeggFarming from './img/veggFarming.svg';
import icoDuckWars from './img/duck-wars.svg';
import icoMetarace from './img/metarace.png';
import icoTrade from './img/trade.svg';
import icoRent from './img/rent.svg';
import icoRebirth from './img/rebirth.svg';
import icoSend from './img/send.svg';
import st from './TabMain.module.scss';

interface IGetActions {
    isOwnedByCurrentAddress: boolean;
    data: IDuckDetails;
    marketPrice: number;
    nftId: string;
    t: TFunction;
    isRentEnabled: boolean;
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

export const getActions = ({
    isRentEnabled,
    isOwnedByCurrentAddress,
    data,
    marketPrice,
    nftId,
    t,
}: IGetActions): TGetActions => {
    const {
        inWars = false,
        onFarming = false,
        onSale = false,
        farmingParams,
        world,
        onFarmingVegg = false,
        eggProduction,
    } = data;
    const notAvailableVeggFarming: boolean = (data?.rarity ?? 0) < 69;

    return [
        {
            id: 'duck-hunt',
            hidden: checkDuckHunt(world),
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.HUNT }),
            icon: icoHunt,
            mod: st.btnHunt,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.hunt"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                />
            ),
        },
        {
            id: 'farming',
            color: 'green',
            hidden: onFarming || false,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.FARMING }),
            icon: icoFarming,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.farming"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ value: farmingParams?.farmingPower?.toFixed(0), est: eggProduction }}
                />
            ),
        },
        {
            id: 'veggFarming',
            color: 'pink',
            hidden: onFarmingVegg || notAvailableVeggFarming,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.VEGG_FARMING }),
            icon: icoVeggFarming,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.vegg_farming"
                    components={{ span: <Text color="pink" className={st.btnAdditionalInfo} /> }}
                />
            ),
        },
        {
            id: 'duckWars',
            hidden: inWars,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.WARS }),
            icon: icoDuckWars,
            mod: st.btnDuckWars,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.duckWars"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                />
            ),
        },
        {
            id: 'metarace',
            hidden: checkMetaRace(world),
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.METARACE }),
            icon: icoMetarace,
            mod: st.btnMetarace,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.metarace"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                />
            ),
        },
        {
            id: 'trade',
            hidden: !isOwnedByCurrentAddress || onSale,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.TRADE }),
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
            id: 'rent',
            hidden: !isOwnedByCurrentAddress || !isRentEnabled,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.RENT }),
            icon: icoRent,
            mod: st.btnRent,
            iconClassName: st.btnRentIcon,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.rent"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ price: getPrice(marketPrice, true) }}
                />
            ),
            subtitle: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.rent_subtitle"
                    components={{ span: <Text className={st.btnAdditionalInfo} /> }}
                />
            ),
        },
        {
            id: 'rebirth',
            hidden: false,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.REBIRTH }),
            icon: icoRebirth,
            mod: st.btnRebirth,
            title: t('duckpage.main_tab.actions.rebirth'),
        },
        {
            id: 'send',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES.DUCK, { nftId, tab: EDuckTabs.SEND }),
            icon: icoSend,
            mod: st.btnSend,
            title: t('duckpage.main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: IDuckDetails;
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
