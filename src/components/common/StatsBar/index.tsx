import React, { FC } from 'react';
import cn from 'classnames';

import st from './StatsBar.module.scss';

interface IStatsBar {
    className?: string;
}

const StatsBar: FC<IStatsBar> = ({ children, className }) => <div className={cn(st.stats, className)}>{children}</div>;

export default StatsBar;
