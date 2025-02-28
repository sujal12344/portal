import { isValidElement, useMemo } from 'react';

import { toString } from '$/utils/functional';

import st from './BulletList.module.scss';

interface IProps<I> {
    className?: string;
    items: JSX.Element[];
    getItemKey?: (item: I) => string | number;
}

const BulletList = <I,>({ className, items, getItemKey }: IProps<I>): JSX.Element | null => {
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
                <li key={item.props.i18nKey} className={st.item}>
                    {item}
                </li>
            ))}
        </ul>
    );
};

export default BulletList;
