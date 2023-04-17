import React, { FC } from 'react';

import StatsBar from '$/components/common/StatsBar';
import MobileScrollerContainer from '$/components/common/MobileScrollerContainer';

import FarmStatsItem from '../FarmStatsItem';
import getItems from './config';
import st from './FarmStats.module.scss';

interface IFarmStats {
    loaded: boolean;
    className?: string;
    items: { [index: number]: any[] };
    stats: any;
}

const FarmStats: FC<IFarmStats> = ({ loaded, className, items, stats }) => (
    <MobileScrollerContainer className={className}>
        <StatsBar className={st.statsBar}>
            {getItems({ loaded, items, stats }).map(({ icon, value, tooltipText, title, tooltipValues }) => (
                <FarmStatsItem
                    key={title}
                    className={st.icon}
                    icon={icon}
                    value={value}
                    tooltipText={tooltipText}
                    title={title}
                    {...(tooltipValues && { tooltipValues })}
                />
            ))}
        </StatsBar>
    </MobileScrollerContainer>
);

export default FarmStats;
