import dayjs from 'dayjs';
import i18n from 'i18next';
import { ReactNode } from 'react';
import { TFunction, Trans } from 'react-i18next';
import { generatePath } from 'react-router-dom';

import { AllAnimalProps, AnimalCalls, AnimalType } from '$shared/types/animals';

import { Props as ButtonProps } from '$/components/common/Button';
import ExternalLink from '$/components/common/ExternalLink';
import Text from '$/components/common/Text';
import ROUTES from '$/constants/routes';
import getUrl from '$/utils/getUrl';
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
    data: AllAnimalProps;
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

export const getActions = ({ isOwnedByCurrentAddress, data, nftId, t, animal }: IGetActions): TGetActions => {
    const { onFarming = false, eggProduction } = data;

    return [
        {
            id: 'farming',
            color: 'yellow',
            hidden: onFarming,
            href: getUrl(ROUTES[animal], { nftId, tab: EAnimalTabs.FARMING }),
            icon: iconFarming,
            title: (
                <Trans
                    ns="AnimalPage"
                    i18nKey={`main_tab.actions.farming`}
                    components={{ span: <Text color="yellow" className={st.btnAdditionalInfo} /> }}
                    values={{ value: eggProduction, asset: AnimalCalls[animal].farmingAsset }}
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
                    ns="AnimalPage"
                    i18nKey="main_tab.actions.trade"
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
            title: t('main_tab.actions.rebirth'),
        },
        {
            id: 'send',
            hidden: !isOwnedByCurrentAddress,
            href: getUrl(ROUTES[animal], { nftId, tab: EAnimalTabs.SEND }),
            icon: iconSend,
            mod: st.btnSend,
            title: t('main_tab.actions.send'),
        },
    ];
};

type IGetStatistics = {
    data: AllAnimalProps;
    t: TFunction;
    i18n: i18n;
    animalType: AnimalType;
};

export const getStatistics = ({
    data,
    t,
    i18n: { language },
    animalType,
}: IGetStatistics): StatisticsProps['items'] => {
    const { createdAt, owner = '', name } = data;

    const routeMap = {
        [AnimalType.DUCKS]: ROUTES.NEW_FARM_DUCKS,
        [AnimalType.TURTLES]: ROUTES.NEW_FARM_TURTLES,
        [AnimalType.CANINES]: ROUTES.NEW_FARM_CANINES,
        [AnimalType.FELINES]: ROUTES.NEW_FARM_FELINES,
        [AnimalType.MUTANTS]: ROUTES.NEW_FARM_MUTANTS,
        // [AnimalType.EAGLES]: ROUTES.NEW_FARM_EAGLES,
    };
    const route = routeMap[animalType] || ROUTES.NEW_FARM;

    return [
        {
            title: t('main_tab.stats.owner'),
            value: (
                <ExternalLink
                    className={st.link}
                    href={generatePath(route, { address: owner, tab: 'all', page: null })}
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
