import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import i18n from 'i18next';
import dayjs from 'dayjs';
import { generatePath } from 'react-router-dom';

import { IMutantDetails } from '$shared/types';

import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { Props as ButtonProps } from '$/components/common/Button';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';
import { getPrice } from '$/utils/ducks';
import iconFarming from '$/assets/svg/turtles/turtle-farming.svg';
import { EMutantTabs } from '$/types/mutant';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';
import iconSend from '../../../DuckPage/smarties/TabMain/img/send.svg';
import iconTrade from '../../../DuckPage/smarties/TabMain/img/trade.svg';
import st from './TabMain.module.scss';

interface IGetActions {
    isOwnedByCurrentAddress: boolean;
    data: IMutantDetails;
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
    const { status = { onMutarium: false, onSale: false } } = data;

    return [
        {
            id: 'farming',
            color: 'yellow',
            hidden: !isOwnedByCurrentAddress || status?.onSale || status.onMutarium,
            href: getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.FARMING }),
            icon: iconFarming,
            title: (
                <Trans
                    i18nKey="mutantpage.main_tab.actions.farming"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                />
            ),
        },

        {
            id: 'trade',
            hidden: !isOwnedByCurrentAddress || status?.onSale || status.onMutarium,
            href: getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.TRADE }),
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
            id: 'send',
            hidden: !isOwnedByCurrentAddress || status?.onSale || status.onMutarium,
            href: getUrl(ROUTES.MUTANT, { nftId, tab: EMutantTabs.SEND }),
            icon: iconSend,
            mod: st.btnSend,
            title: t('duckpage.main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: IMutantDetails;
    t: TFunction;
    i18n: i18n;
};

export const getStatistics = ({ data, t, i18n: { language } }: IGetStatistics): StatisticsProps['items'] => {
    const { assetDetails } = data;
    const createdDate = new Date(assetDetails.issueTimestamp);

    return [
        {
            title: t('duckpage.main_tab.stats.owner'),
            value: (
                <ExternalLink className={st.link} href={generatePath(ROUTES.FARM, { address: assetDetails.owner })}>
                    {assetDetails.owner}
                </ExternalLink>
            ),
        },
        {
            title: t('duckpage.main_tab.stats.hatchDate'),
            value: dayjs(createdDate).locale(language).format('lll'),
        },
        {
            title: t('duckpage.main_tab.stats.genotype'),
            value: assetDetails.description,
        },
    ];
};
