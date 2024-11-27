import cn from 'classnames';
import { FC } from 'react';

import st from './Total.module.css';

type Props = {
    title: string;
    value: string | string[];
    className?: string;
};

const TotalItem: FC<Props> = ({ title, value, className }) => (
    <div className={cn(st.container, className)}>
        <div className={st.title}>{title}</div>
        {typeof value === 'string' ? (
            <div className={st.value}>{value}</div>
        ) : (
            <div className={st.value} style={{ display: 'flex', flexDirection: 'column' }}>
                {value.map((item) => (
                    <span key={item}>{item}</span>
                ))}
            </div>
        )}
    </div>
);

export default TotalItem;
