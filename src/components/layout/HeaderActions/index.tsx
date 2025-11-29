import cn from 'classnames';
import { FC, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';

import { isDevEnv } from '$shared/utils';

import Input from '$/components/common/Input';
import BalanceWidget from '$/components/layout/BalanceWidget';
import Notifier from '$/components/layout/Notifier';
import ROUTES from '$/constants/routes';
import { useEventBackgroundHasAnimations, useHandleToggleFileAnimations } from '$/hooks/features/useEventStyles';
import { authSelector } from '$/store/selectors';

import st from './HeaderActions.module.scss';
import useSearch from './hooks';

interface IProps {
    className?: string;
    widgetClassName?: string;
}

const icoStatistics = '/svg/ranking.svg';
const icoSearch = '/svg/search.svg';
const icoClose = '/svg/close.svg';

const HeaderActions: FC<IProps> = ({ className, widgetClassName }) => {
    const { t } = useTranslation();

    const { address } = useSelector(authSelector);
    const isAuthenticated = Boolean(address);

    const { isShowSearch, search, searchRef, handleToggleSearch, handleChangeSearch, handleSearchSubmit } = useSearch();

    const eventIsEnabled = useEventBackgroundHasAnimations();
    const { setAnimation } = useHandleToggleFileAnimations();

    const getStoredAnimationDisabled = () => {
        const raw = localStorage.getItem('animationIsDisabled');
        return raw ? JSON.parse(raw) : false;
    };

    const [animationIsDisabled, setAnimationIsDisabled] = useState<boolean>(getStoredAnimationDisabled());

    useEffect(() => {
        setAnimation(!animationIsDisabled);
    }, [animationIsDisabled, setAnimation]);

    const onHandleEventAnimation = () => {
        const currentRaw = localStorage.getItem('animationIsDisabled');
        const current = currentRaw ? JSON.parse(currentRaw) : false;
        const next = !current;

        setAnimationIsDisabled(next);
        localStorage.setItem('animationIsDisabled', JSON.stringify(next));
        setAnimation(!next);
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
