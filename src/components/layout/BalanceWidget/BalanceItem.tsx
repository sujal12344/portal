import cn from 'classnames';

import st from './BalanceWidget.module.scss';

interface Props {
    title: number | string;
    icon: string;
    color: 'default' | 'pink';
    className?: string;
}

const BalanceItem = ({ title, icon, color, className }: Props): JSX.Element => (
    <span className={st.item}>
        {title}
        {icon && <img src={icon} alt={title as string} className={cn(st.ico, st[`icon-${color}`], className)} />}
    </span>
);

export default BalanceItem;
