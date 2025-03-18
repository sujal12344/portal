import cn from 'classnames';
import { useCallback } from 'react';
import { NavLink } from 'react-router-dom';

import type { Primitive } from '$shared/types';

import st from './TabsMenu.module.scss';

interface Props<S extends Primitive> {
    isCurrent: boolean;
    className?: string;
    title: string;
    slug: S;
    to?: string;
    onChange?: (slug: S) => void;
}

const TabButton = <S extends Primitive>({ isCurrent, className, title, slug, to, onChange }: Props<S>): JSX.Element => {
    const handleChangeTab = useCallback(() => {
        onChange?.(slug);
    }, [onChange, slug]);

    const classNames = cn(st.btn, { [st.active]: isCurrent }, className);

    if (to) {
        return (
            <NavLink
                to={to}
                className={({ isActive }) => cn(classNames, { [st.active]: isActive })}
                onClick={handleChangeTab}
            >
                {title}
            </NavLink>
        );
    }

    return (
        <button type="button" className={classNames} onClick={handleChangeTab}>
            {title}
        </button>
    );
};

export default TabButton;
