import React, { isValidElement, ReactNode, useMemo } from 'react';

import { identity, toString } from '$/utils/functional';

import st from './BulletList.module.scss';

interface IProps<I> {
    className?: string;
    items: I[];
    getItemKey?: (item: I) => string | number;
    renderItem?: (item: I) => ReactNode;
}

const BulletList = <I,>({ className, items, getItemKey, renderItem = identity }: IProps<I>): JSX.Element | null => {
    const toKey = useMemo(() => {
        if (getItemKey) {
            return getItemKey;
        }

        if (isValidElement(items[0])) {
            return (item) => item.key;
        }

        return toString;
    }, [getItemKey, items]);

    if (items.length === 0) {
        return null;
    }

    return (
        <ul className={className}>
            {items.map((item) => (
                <li key={toKey(item)} className={st.item}>
                    {renderItem(item)}
                </li>
            ))}
        </ul>
    );
};

export default BulletList;
