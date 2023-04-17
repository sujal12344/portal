import React from 'react';
import cn from 'classnames';

import type { TSVG } from '$/types/svg';
import Icon from '$/components/common/Icon';

import st from './BalanceWidget.module.scss';

interface Props {
    title: number | string;
    icon: TSVG;
    color: 'default' | 'pink';
}

const BalanceItem = ({ title, icon, color }: Props): JSX.Element => (
    <span className={st.item}>
        {title}
        {icon && <Icon size="small" item={icon} className={cn(st.ico, st[`icon-${color}`])} />}
    </span>
);

export default BalanceItem;
