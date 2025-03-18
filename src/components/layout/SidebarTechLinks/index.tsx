import cn from 'classnames';
import { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { NavLink } from 'react-router-dom';

import Tooltip from '$/components/common/Tooltip';
import useLogout from '$/hooks/useLogout';
import { authAddressSelector } from '$/store/selectors';

import getAdditionalItems from './config';
import st from './SidebarTechLinks.module.scss';

interface IProps {
    className?: string;
}

const SidebarTechLinks: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();
    const logOut = useLogout();

    const address = useSelector(authAddressSelector);

    return (
        <nav className={className}>
            {getAdditionalItems({ address, logOut }).map(({ icon, i18nKey, to, onClick }) => (
                <Tooltip
                    className={st.item}
                    key={i18nKey}
                    position="right"
                    theme="silver"
                    target={
                        <NavLink
                            to={to}
                            className={({ isActive }) => cn(st.link, { [st.active]: isActive })}
                            onClick={onClick}
                        >
                            <img src={icon} alt={t(i18nKey)} className={st.imageButton} />
                        </NavLink>
                    }
                >
                    <p>{t(i18nKey)}</p>
                </Tooltip>
            ))}
        </nav>
    );
};

export default SidebarTechLinks;
