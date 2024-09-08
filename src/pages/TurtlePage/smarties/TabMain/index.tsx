import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { ROUTES } from '$/constants';
import Text from '$/components/common/Text';
import Title from '$/components/common/Title';
import Button from '$/components/common/Button';
import { useRouteParams } from '$/hooks/react-router';
import { useTurtleParams } from '$/hooks/turtle';
import Statistics from '$/pages/DuckPage/components/Statistics';
import BidsHistory from '$/pages/DuckPage/smarties/BidsHistory';
import OnSale from '$/pages/DuckPage/smarties/OnSale';
import useTurtleDetailsV2 from '$/hooks/turtle/useTurtleDetailsV2';

import Header from '../../../DuckPage/components/Header';
import OnFarming from '../OnFarming';
import { useMarketPrice, useOwnedByCurrentAddress } from '../../hooks';
import { getActions, getStatistics } from './config';
import st from './TabMain.module.scss';

const TabMain: FC = () => {
    const { nftId } = useRouteParams(ROUTES.TURTLE);
    const { t, i18n } = useTranslation();

    const { data, data: { onFarming, onSale } = {} } = useTurtleDetailsV2(nftId);
    const parameters = useTurtleParams(data);
    const isOwnedByCurrentAddress = useOwnedByCurrentAddress();
    const marketPrice = useMarketPrice();

    if (!data || !parameters) {
        return null;
    }

    return (
        <>
            <Header />

            {onFarming && <OnFarming />}

            {onSale && <OnSale />}

            <div className={st.buttonsContainer}>
                <Title as="h2" size="h3" className={st.title}>
                    {t('duckpage.main_tab.actions.title')}
                </Title>

                {!onFarming &&
                    !onSale &&
                    getActions({ isOwnedByCurrentAddress, data, marketPrice, nftId, t }).map((item) => {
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

            <Statistics rowClassName={st.statisticsRow} items={getStatistics({ data, t, i18n })} />

            <BidsHistory className={st.bidsHistory} />
        </>
    );
};

export default TabMain;
