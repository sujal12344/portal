import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import { useDuckParams } from '$/hooks/duck';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import { useRouteParams } from '$/hooks/react-router';

import Header from '../../components/Header';
import Statistics from '../../components/Statistics';
import OnSale from '../OnSale';
import InWars from '../InWars';
import OnOpensea from '../OnOpensea';
import InDuckHunt from '../InDuckHunt';
import BidsHistory from '../BidsHistory';
import useMarketPrice from '../OnSale/hooks/useMarketPrice';
import { useOwnedByCurrentAddress } from '../../hooks';
import { getActions, getStatistics } from './config';
import st from './TabMain.module.scss';
import InRental from '../InRental';
import OnFarmingVegg from '../OnFarmingVegg';
import OnFarming from '../OnFarming';
import { DuckTabsProps } from '../../config';

const TabMain: FC<DuckTabsProps> = ({ data }: DuckTabsProps) => {
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { t, i18n } = useTranslation();

    const { rental, onFarming, onSale, onFarmingVegg, inWars, farmingParams, isOnOpensea, inHunt, owner } = data;
    const parameters = useDuckParams(data);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress(owner);

    const marketPrice = useMarketPrice();

    const isRentEnabled = useFeatureFlag('RENT_ENABLED');
    if (!data || !parameters) {
        return null;
    }

    return (
        <>
            <Header />

            {rental && <InRental />}

            {onFarming && <OnFarming data={data} toClaim={farmingParams?.toClaim} owner={owner} />}

            {onFarmingVegg && <OnFarmingVegg owner={owner} />}

            {onSale && <OnSale />}

            {isOnOpensea && <OnOpensea />}

            {inWars && <InWars />}

            {!rental && inHunt && <InDuckHunt />}
            {!rental && !onFarming && !onFarmingVegg && !onSale && !isOnOpensea && !inWars && !inHunt && (
                <div className={st.buttonsContainer}>
                    <Title as="h2" size="h3" className={st.title}>
                        {t('duckpage.main_tab.actions.title')}
                    </Title>
                    {getActions({ isRentEnabled, isOwnedByCurrentAddress, data, marketPrice, nftId, t }).map((item) => {
                        const {
                            hidden,
                            id,
                            color,
                            icon,
                            mod,
                            iconClassName,
                            title: actionTitle,
                            subtitle,
                            href,
                        } = item;

                        if (hidden) {
                            return null;
                        }

                        return (
                            <Button
                                fluid
                                key={id}
                                className={cn(st.btn, mod)}
                                color={color}
                                href={href}
                                size="biggest"
                                startIcon={<img src={icon} alt="" className={st.icon} />}
                                type="icon-rounded"
                                selectionClassName={st.btnSelection}
                                iconClassName={iconClassName}
                            >
                                <div>
                                    <Text className={st.btnContent}>{actionTitle}</Text>
                                    {subtitle && <Text className={st.btnSubtitle}>{subtitle}</Text>}
                                </div>
                            </Button>
                        );
                    })}
                </div>
            )}

            <Statistics rowClassName={st.statisticsRow} items={getStatistics({ data, t, i18n })} />

            <BidsHistory className={st.bidsHistory} />
        </>
    );
};

export default TabMain;
