import cn from 'classnames';
import { FC } from 'react';

import st from './StatsBarItem.module.scss';

interface IStatsBarItemProps {
    className?: string;
    titleClassName?: string;
    title: string;
    value: string | number;
    icon?: JSX.Element;
    t;
}

const StatsBarItem: FC<IStatsBarItemProps> = ({ className, titleClassName, title, value, icon, t }) => (
    <div className={cn(st.item, className)}>
        <div className={st.number}>
            {value}
            {icon}
        </div>

        <p className={cn(st.title, [titleClassName])}>{t(title)}</p>
    </div>
);

export default StatsBarItem;
