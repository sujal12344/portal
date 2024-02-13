import React, { FC } from 'react';
import { Trans } from 'react-i18next';
import cn from 'classnames';

import st from './StatsBarItemReferral.module.scss';

interface IStatsBarItemProps {
    className?: string;
    titleClassName?: string;
    title: string;
    value: string | number;
    icon?: JSX.Element;
}

const StatsBarItemReferral: FC<IStatsBarItemProps> = ({ className, titleClassName, title, value, icon }) => (
    <div className={cn(st.item, className)}>
        <p className={cn(st.title, [titleClassName])}>
            <Trans i18nKey={title} />
        </p>
        <div className={st.number}>
            {value}
            {icon}
        </div>
    </div>
);

export default StatsBarItemReferral;
