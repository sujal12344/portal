import React, { FC } from 'react';
import cn from 'classnames';

import st from './TotalItem.module.css';

type Props = {
    title: string;
    value: string;
    className?: string;
};

const TotalItem: FC<Props> = ({ title, value, className }) => (
    <div className={cn(st.container, className)}>
        <div className={st.title}>{title}</div>
        <div className={st.value}>{value}</div>
    </div>
);

export default TotalItem;
