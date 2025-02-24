import cn from 'classnames';
import { FC } from 'react';

import { TSVG } from '$/types/svg';

import st from './Icons.module.scss';

interface IProps {
    className?: string;
    item: TSVG | string;
    size?: 'default' | 'xs' | 'small' | 'middle' | 'large';
}

const Icon: FC<IProps> = ({ className, item, size = 'default' }) => {
    if (typeof item === 'string') {
        return <img src={item as string} className={cn(st.icon, st[size], className)} alt="Icon" />;
    }

    const { viewBox, id } = item;

    return (
        <svg className={cn(st.icon, st[size], className)} viewBox={viewBox} role="img">
            <use xlinkHref={`/sprite/sprite.svg#${id}`} />
        </svg>
    );
};

export default Icon;
