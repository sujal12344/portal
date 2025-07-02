import dayjs from 'dayjs';
import i18n from 'i18next';
import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import { generatePath } from 'react-router-dom';

import { IMutantDetailsLocked } from '$shared/types/mutants';

import iconFarming from '$/assets/svg/turtles/turtle-farming.svg';
import { Props as ButtonProps } from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import ROUTES from '$/constants/routes';
import { EMutantTabs } from '$/types/mutant';
import { getPrice } from '$/utils/ducks';
import getUrl from '$/utils/getUrl';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';
import iconSend from '../../../DuckPage/smarties/TabMain/img/send.svg';
import iconTrade from '../../../DuckPage/smarties/TabMain/img/trade.svg';
import st from './TabMain.module.scss';

interface IGetActions {
    isOwnedByCurrentAddress: boolean;
    data: IMutantDetailsLocked;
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
    const { onFarming = false, onSale = false } = data;

    return [
        {
            id: 'farming',
            color: 'yellow',
            hidden: !isOwnedByCurrentAddress || onSale || onFarming,
            href: getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.FARMING }),
            icon: iconFarming,
            title: (
                <Trans
                    ns="AnimalPage"
                    i18nKey="main_tab.actions.farming_mutants"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                />
            ),
        },

        {
            id: 'trade',
            hidden: !isOwnedByCurrentAddress || onSale || onFarming,
            href: getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.TRADE }),
            icon: iconTrade,
            mod: st.btnTrade,
            title: (
                <Trans
                    ns="AnimalPage"
                    i18nKey="main_tab.actions.trade"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ price: getPrice(marketPrice, false) }}
                />
            ),
        },
        {
            id: 'send',
            hidden: !isOwnedByCurrentAddress || onSale || onFarming,
            href: getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.SEND }),
            icon: iconSend,
            mod: st.btnSend,
            title: t('main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: IMutantDetailsLocked;
    t: TFunction;
    i18n: i18n;
};

export const getStatistics = ({ data, t, i18n: { language } }: IGetStatistics): StatisticsProps['items'] => {
    const { createdAt, owner = '', name } = data;

    return [
        {
            title: t('main_tab.stats.owner'),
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
            title: t('main_tab.stats.hatchDate'),
            value: dayjs(createdAt).locale(language).format('lll'),
        },
        {
            title: t('main_tab.stats.genotype'),
            value: name,
        },
    ];
};
