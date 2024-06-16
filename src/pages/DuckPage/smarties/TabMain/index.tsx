import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import { useDuckDetails, useDuckParams } from '$/hooks/duck';
import { checkDuckHunt } from '$/utils/ducks';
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
import OnLegacyFarming from '../OnLegacyFarming';
import OnFarming from '../OnFarming';

const TabMain: FC = () => {
    const { nftId } = useRouteParams(ROUTES.DUCK);
    const { t, i18n } = useTranslation();

    const {
        data,
        data: { inWars, isOnOpensea, onFarming, onSale, world, rental, onFarmingVegg, onLegacyFarming, toClaim } = {},
    } = useDuckDetails(nftId);
    const parameters = useDuckParams(data);

    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();

    const marketPrice = useMarketPrice();

    const isRentEnabled = useFeatureFlag('RENT_ENABLED');
    if (!data || !parameters) {
        return null;
    }

    return (
        <>
            <Header />

            {rental && <InRental />}

            {onFarming && <OnFarming data={data} toClaim={toClaim} />}

            {onLegacyFarming && <OnLegacyFarming />}

            {onFarmingVegg && <OnFarmingVegg />}

            {onSale && <OnSale />}

            {isOnOpensea && <OnOpensea />}

            {inWars && <InWars />}

            {!rental && checkDuckHunt(world) && <InDuckHunt />}
            {!rental &&
                !onFarming &&
                !onLegacyFarming &&
                !onFarmingVegg &&
                !onSale &&
                !isOnOpensea &&
                !inWars &&
                !checkDuckHunt(world) && (
                    <div className={st.buttonsContainer}>
                        <Title as="h2" size="h3" className={st.title}>
                            {t('duckpage.main_tab.actions.title')}
                        </Title>
                        {getActions({ isRentEnabled, isOwnedByCurrentAddress, data, marketPrice, nftId, t }).map(
                            (item) => {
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
                            },
                        )}
                    </div>
                )}

            <Statistics rowClassName={st.statisticsRow} items={getStatistics({ data, t, i18n })} />

            <BidsHistory className={st.bidsHistory} />
        </>
    );
};

export default TabMain;
