import cn from 'classnames';
import { FC } from 'react';

import st from './StatsBarItem.module.scss';
import { IWithTranslation } from '$/components/old-pages/common.types';

interface IStatsBarItemProps {
    className?: string;
    titleClassName?: string;
    title?: string;
    value: string | number;
    icon?: JSX.Element;
    t: IWithTranslation['t'];
    titleParams?: Record<string, string | number>;
}

const StatsBarItem: FC<IStatsBarItemProps> = ({ className, titleClassName, title, value, icon, t, titleParams }) => (
    <div className={cn(st.item, className)}>
        <div className={st.number}>
            {value}
            {icon}
        </div>

        <p className={cn(st.title, [titleClassName])}>{t(title, titleParams ? titleParams : null)}</p>
    </div>
);

export default StatsBarItem;
