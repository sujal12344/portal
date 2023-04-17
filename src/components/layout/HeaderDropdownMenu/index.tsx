import { FC, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Trans } from 'react-i18next';
import domAlign from 'dom-align';
import cn from 'classnames';

import { useToggleOpen } from '$/hooks/useToggleOpen';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useLogout from '$/hooks/useLogout';
import { authAddressSelector } from '$/store/selectors';

import { getItems, SETTINGS } from './config';
import BalanceWidget from '../BalanceWidget';
import st from './HeaderDropdownMenu.module.scss';

interface IProps {
    className?: string;
}

const HeaderDropdownMenu: FC<IProps> = ({ className }) => {
    const logOut = useLogout();
    const listRef = useRef<HTMLDivElement>(null);
    const parentRef = useRef<HTMLDivElement>(null);

    const [listWidth, setListWidth] = useState(0);
    const address = useSelector(authAddressSelector);

    const { isOpen, ref, setOpen } = useToggleOpen();

    useEffect(() => {
        if (isOpen) {
            domAlign(listRef.current, parentRef.current, SETTINGS);
        }
    }, [isOpen]);

    const handleOpen = useEffectiveCallback(() => {
        if (!listWidth) {
            setListWidth(parentRef?.current?.offsetWidth || 0);
        }

        setOpen(!isOpen);
    });

    const handleClick = useEffectiveCallback((onClick) => () => {
        onClick?.();
        setOpen(false);
    });

    const renderMenu = () => {
        const menu = (
            <div className={st.list} ref={listRef} style={{ width: listWidth }}>
                <div className={st.listContainer} ref={ref}>
                    {getItems({ address, logOut }).map(({ to, i18nKey, onClick }) => {
                        if (to) {
                            return (
                                <Link to={to} className={st.listItem} key={i18nKey} onClick={handleClick(onClick)}>
                                    <Trans i18nKey={i18nKey} />
                                </Link>
                            );
                        }

                        return (
                            <button type="button" className={st.listItem} key={i18nKey} onClick={handleClick(onClick)}>
                                <Trans i18nKey={i18nKey} />
                            </button>
                        );
                    })}
                </div>
            </div>
        );

        if (isOpen) {
            return createPortal(menu, document.body);
        }
    };

    return (
        <div className={cn(st.dropdownMenu, { [st.show]: isOpen }, className)} ref={parentRef}>
            <button type="button" onClick={handleOpen} ref={ref}>
                <BalanceWidget active={isOpen} />
            </button>

            {renderMenu()}
        </div>
    );
};

export default HeaderDropdownMenu;
