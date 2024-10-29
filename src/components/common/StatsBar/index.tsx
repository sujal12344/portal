import cn from 'classnames';
import { FC } from 'react';

import st from './StatsBar.module.scss';

interface IStatsBar {
    className?: string;
}

const StatsBar: FC<IStatsBar> = ({ children, className }) => <div className={cn(st.stats, className)}>{children}</div>;

export default StatsBar;
