import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import cn from 'classnames';

import { MarketplaceLinks } from '$shared/utils/links';

import icoSliders from '$/assets/sprite/sliders.svg';
import icoClose from '$/assets/sprite/close.svg';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import Icon from '$/components/common/Icon';
import useAuth from '$/hooks/useAuth';
import ExternalLink from '$/components/common/ExternalLink';

import Productivity from '../Productivity';
import RewardRatio from '../RewardRatio';
import OrderBy from '../OrderBy';
import st from './Sidebar.module.scss';
import Capacity from '../Capacity';
import LockTimeInDays from '../LockTimeInDays';
import YourRentedDucks from '../YourRentedDucks';

interface IProps {
    className?: string;
}

const SPICE_PRODUCTIVITY_ENABLED = false; // TODO: open after implementing SPICE productivity

const Sidebar: FC<IProps> = ({ className }) => {
    const { t } = useTranslation();

    const [isOpened, setOpen] = useState(false);
    const { isAuth } = useAuth();

    const handleClick = useEffectiveCallback(() => setOpen((oldOpen) => !oldOpen));

    return (
        <div className={cn(st.sidebar, { [st.opened]: isOpened }, 'rental-sidebar-event', className)}>
            <div className={st.textContainer}>
                <ExternalLink href={MarketplaceLinks.Rental_HowRentDuck}>
                    {t('marketplace_rental.how_rent_duck')}
                </ExternalLink>
                <p>{t('marketplace_rental.description')}</p>
            </div>

            <div className={st.sortingContainer}>
                <OrderBy
                    arrowClassName={st.sortingArrow}
                    className={st.sorting}
                    dropdownClassName={st.sortingDropdown}
                />

                <button type="button" className={st.mobileFiltersBtn} onClick={handleClick}>
                    <Icon item={isOpened ? icoClose : icoSliders} />
                </button>
            </div>

            <div className={st.mobileDropdown}>
                {isAuth && <YourRentedDucks className={st.section} />}

                <RewardRatio className={st.section} />

                <LockTimeInDays className={st.section} />

                {SPICE_PRODUCTIVITY_ENABLED && <Productivity className={st.section} />}

                <Capacity className={st.section} />
            </div>
        </div>
    );
};

export default Sidebar;
