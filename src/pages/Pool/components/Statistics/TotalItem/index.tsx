import React, { FC } from 'react';
import cn from 'classnames';

import st from './Total.module.css';

type Props = {
    title: string;
    value: string;
    className?: string;
};

const Total: FC<Props> = ({ title, value, className }) => (
    <div className={cn(st.container, 'pool-item-event', className)}>
        <div className={st.title}>{title}</div>
        <div className={st.value}>{value}</div>
    </div>
);

export default Total;
