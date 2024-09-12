import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import Tooltip from '$/components/common/Tooltip';
import useWindowSize from '$/hooks/useWindowSize';

import st from './SidebarNav.module.scss';

interface Props {
    path: string;
    textKey: string;
    external?: boolean;
    internal?: boolean;
    icon?: string;
    isNew?: boolean;
    isBeta?: boolean;
    imageClassName?: string;
}

const SidebarNavItem = (props: Props): JSX.Element => {
    const { t } = useTranslation();
    const { isTablet } = useWindowSize();
    const { pathname } = useLocation();

    const { icon, path, textKey, external, isNew, isBeta, imageClassName, internal } = props;
    const text = t(textKey);

    const img = <img src={icon} alt={text} className={imageClassName || st.img} />;

    let link;

    if (external) {
        link = (
            <a href={path} className={`${st.link} sidebar-link-event`} rel="noopener noreferrer" target="_blank">
                {img}
            </a>
        );
    } else if (internal) {
        link = (
            <a href={path} className={`${st.link} sidebar-link-event`} rel="noopener noreferrer">
                {img}
            </a>
        );
    } else {
        link = (
            <Link
                to={path}
                className={cn(
                    st.link,
                    'sidebar-link-event',
                    { [st.active]: pathname.includes(path) },
                    { 'sidebar-link-event-active': pathname.includes(path) },
                )}
            >
                <div className={st.newContainer}>
                    {isNew && <span className={st.new}>NEW</span>}
                    {isBeta && <span className={st.new}>BETA</span>}
                </div>
                {img}
            </Link>
        );
    }

    return (
        <Tooltip isHideTooltip={isTablet} theme="silver" position="right" className={st.tooltip} target={link}>
            {text}
        </Tooltip>
    );
};

export default SidebarNavItem;
