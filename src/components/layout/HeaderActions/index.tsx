import React, { FC, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { isDevEnv } from '$shared/utils';

import icoClose from '$/assets/sprite/close.svg';
import icoSearch from '$/assets/sprite/search.svg';
import { authSelector } from '$/store/selectors';
import ROUTES from '$/constants/routes';
import Icon from '$/components/common/Icon';
import Input from '$/components/common/Input';
import Notifier from '$/components/layout/Notifier';
import BalanceWidget from '$/components/layout/BalanceWidget';
import { useEventBackgroundHasAnimations } from '$/hooks/features/useEventStyles';

import useSearch from './hooks';
import st from './HeaderActions.module.scss';

interface IProps {
    className?: string;
    widgetClassName?: string;
}

const HeaderActions: FC<IProps> = ({ className, widgetClassName }) => {
    const { t } = useTranslation();

    const { address } = useSelector(authSelector);

    const { isShowSearch, search, searchRef, handleToggleSearch, handleChangeSearch, handleSearchSubmit } = useSearch();

    const isAuthenticated = Boolean(address);

    const eventIsEnabled = useEventBackgroundHasAnimations();

    const [animationIsDisabled, setAnimationIsDisabled] = useState(
        Boolean(localStorage.getItem('animationIsDisabled')),
    );

    const onHandleEventAnimation = () => {
        const IsDisabled = Boolean(localStorage.getItem('animationIsDisabled'));
        if (IsDisabled) {
            localStorage.removeItem('animationIsDisabled');
            setAnimationIsDisabled(true);
        } else {
            localStorage.setItem('animationIsDisabled', 'true');
            setAnimationIsDisabled(Boolean(false));
        }
    };

    return (
        <div className={cn(st.actions, { [st.isShowSearch]: isShowSearch }, className)} ref={searchRef}>
            {isAuthenticated && (
                <Link to={ROUTES.BALANCE} className={st.action}>
                    <BalanceWidget className={widgetClassName} />
                </Link>
            )}

            {!isAuthenticated && (
                <Link to={ROUTES.LOGIN} className={cn(st.action, st.loginBtn)}>
                    {t('header.connect_wallet')}
                </Link>
            )}

            {isDevEnv() && <Notifier className={st.action} />}

            <form className={st.form} role="search" onSubmit={handleSearchSubmit}>
                <Input
                    containerClassName={cn(st.searchInputContainer)}
                    className={cn(st.searchInput)}
                    name="search"
                    placeholder={t('header.search_placeholder')}
                    value={search}
                    onChange={handleChangeSearch}
                />
            </form>

            <button
                type="button"
                className={cn(st.action, st.searchBtn, 'header-actions-item-event')}
                onClick={handleToggleSearch}
            >
                <Icon size="middle" item={icoSearch} className={cn(st.ico, st.icoSearch)} />
                <Icon item={icoClose} className={cn(st.ico, st.icoClose)} />
            </button>
            {eventIsEnabled && (
                <button
                    type="button"
                    onClick={onHandleEventAnimation}
                    className={cn('header-actions-pause-event-animation', {
                        'header-actions-pause-event-animation-active': animationIsDisabled,
                    })}
                >
                    {animationIsDisabled ? 'Enable Animation' : 'Pause Animation'}
                </button>
            )}
        </div>
    );
};

export default HeaderActions;
