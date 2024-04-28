/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { FC } from 'react';
import { useTranslation } from 'react-i18next';

import Tooltip from '$/components/common/Tooltip';
import StatsBarItem from '$/components/common/StatsBarItem';

import st from './FarmStatsItem.module.scss';

interface IFarmStatsItemProps {
    className?: string;
    tooltipText: string;
    tooltipValues?: string | number | Record<string, any>;
    title: string;
    value: string | number;
    icon: string;
}

const FarmStatsItem: FC<IFarmStatsItemProps> = ({ className, tooltipText, tooltipValues, title, value, icon }) => {
    const { t } = useTranslation();

    const target = (
        <StatsBarItem
            className={st.item}
            title={title}
            value={value}
            icon={<img className={st.icon} src={icon} alt="Stats" />}
        />
    );

    return (
        <Tooltip position="bottom" target={target} className={className}>
            {t(tooltipText, tooltipValues)}
        </Tooltip>
    );
};

export default FarmStatsItem;
