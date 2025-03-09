import cn from 'classnames';
import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { isDevEnv } from '$shared/utils';

import icoClose from '$/assets/svg/close.svg';
import icoSearch from '$/assets/svg/search.svg';
import Input from '$/components/common/Input';
import BalanceWidget from '$/components/layout/BalanceWidget';
import Notifier from '$/components/layout/Notifier';
import ROUTES from '$/constants/routes';
import icoStatistics from '$/assets/svg/ranking.svg';
import { useEventBackgroundHasAnimations, useHandleToggleFileAnimations } from '$/hooks/features/useEventStyles';
import { authSelector } from '$/store/selectors';

import st from './HeaderActions.module.scss';
import useSearch from './hooks';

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
    const { setAnimation } = useHandleToggleFileAnimations();

    const [animationIsDisabled, setAnimationIsDisabled] = useState(
        Boolean(localStorage.getItem('animationIsDisabled')),
    );

    const onHandleEventAnimation = () => {
        const IsDisabled = Boolean(localStorage.getItem('animationIsDisabled'));
        if (IsDisabled) {
            localStorage.removeItem('animationIsDisabled');
            setAnimationIsDisabled(true);
            setAnimation(false);
        } else {
            localStorage.setItem('animationIsDisabled', 'true');
            setAnimationIsDisabled(Boolean(false));
            setAnimation(true);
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
                <img src={icoSearch} alt="search" className={cn(st.ico, st.icoSearch)} />
                <img src={icoClose} alt="close" className={cn(st.ico, st.icoClose)} />
            </button>
            <Link to="/statistics" className={cn(st.action, st.statisticsBtn, 'header-actions-item-event')}>
                <img src={icoStatistics} alt="statistics" className={cn(st.ico, st.icoStatistics)} />
            </Link>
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
