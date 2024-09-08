import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import i18n from 'i18next';
import dayjs from 'dayjs';
import { generatePath } from 'react-router-dom';

import { AnimalType, IAnimalDetailsLocked, IAnimalDetailsV2 } from '$shared/types/animals';
import { singularize } from '$shared/utils';

import getUrl from '$/utils/getUrl';
import ROUTES from '$/constants/routes';
import { Props as ButtonProps } from '$/components/common/Button';
import Text from '$/components/common/Text';
import ExternalLink from '$/components/common/ExternalLink';
// import { getPrice } from '$/utils/ducks';
import iconFarming from '$/assets/svg/turtles/turtle-farming.svg';
import iconRebirth from '$/assets/svg/turtles/turtle-rebirth.svg';
import { EAnimalTabs } from '$/types/animal';

import { IProps as StatisticsProps } from '../../../DuckPage/components/Statistics';
import iconSend from '../../../DuckPage/smarties/TabMain/img/send.svg';
import iconTrade from '../../../DuckPage/smarties/TabMain/img/trade.svg';
import st from './TabMain.module.scss';

interface IGetActions {
    isOwnedByCurrentAddress: boolean;
    data: IAnimalDetailsV2 & IAnimalDetailsLocked;
    // marketPrice: number;
    nftId: string;
    t: TFunction;
    animal: AnimalType;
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
    isOwnedByCurrentAddress,
    data,
    nftId,
    t,
    // marketPrice,
    animal,
}: IGetActions): TGetActions => {
    const { onFarming = false, eggProduction /* onSale = false */ } = data;
    const animalName = singularize(animal).toLowerCase();
    return [
        {
            id: 'farming',
            color: 'yellow',
            hidden: onFarming,
            href: getUrl(ROUTES[animal], { nftId, tab: EAnimalTabs.FARMING }),
            icon: iconFarming,
            title: (
                <Trans
                    i18nKey={`${animalName}_page.main_tab.actions.farming`}
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ value: eggProduction }}
                />
            ),
        },

        {
            id: 'trade',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES[animal], { nftId, tab: EAnimalTabs.TRADE }),
            icon: iconTrade,
            mod: st.btnTrade,
            title: (
                <Trans
                    i18nKey="duckpage.main_tab.actions.trade"
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ price: 0 }}
                />
            ),
        },
        {
            id: 'rebirth',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES[animal], { nftId, tab: EAnimalTabs.REBIRTH }),
            icon: iconRebirth,
            mod: st.btnRebirth,
            title: t('duckpage.main_tab.actions.rebirth'),
        },
        {
            id: 'send',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES[animal], { nftId, tab: EAnimalTabs.SEND }),
            icon: iconSend,
            mod: st.btnSend,
            title: t('duckpage.main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: IAnimalDetailsV2;
    t: TFunction;
    i18n: i18n;
};

export const getStatistics = ({ data, t, i18n: { language } }: IGetStatistics): StatisticsProps['items'] => {
    const { createdAt, owner = '', name } = data;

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
            value: dayjs(createdAt).locale(language).format('lll'),
        },
        {
            title: t('duckpage.main_tab.stats.genotype'),
            value: name,
        },
    ];
};
