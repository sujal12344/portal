import cn from 'classnames';
import { FC, ReactNode } from 'react';

import st from './Total.module.scss';

type Props = {
    title: ReactNode;
    value: string;
    className?: string;
    onClick?: () => void;
    id?: string;
};

const Total: FC<Props> = ({ title, value, className, onClick, id }) => (
    <div className={cn(st.container, 'statistics-item-event', className, 'xmas-bg-light')} onClick={onClick} id={id}>
        <h5 className={st.title}>{title}</h5>
        <span className={st.value}>{value}</span>
    </div>
);

export default Total;
