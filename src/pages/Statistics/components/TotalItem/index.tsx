import cn from 'classnames';
import { FC } from 'react';

import st from './Total.module.scss';

type Props = {
    title: string;
    value: string;
    className?: string;
};

const Total: FC<Props> = ({ title, value, className }) => (
    <div className={cn(st.container, 'statistics-item-event', className)}>
        <h5 className={st.title}>{title}</h5>
        <span className={st.value}>{value}</span>
    </div>
);

export default Total;
