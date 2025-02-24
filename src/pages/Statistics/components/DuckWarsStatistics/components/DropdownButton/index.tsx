import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, generatePath } from 'react-router-dom';
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap';

import { ROUTES } from '$/constants';
import cn from 'classnames';
import st from '../../DuckWarsStatistics.module.scss';

interface Props {
    lapid: string;
}

const DropdownButton: FC<Props> = ({ lapid }) => {
    const { t } = useTranslation();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const toggle = () => setDropdownOpen(!dropdownOpen);
    return (
        <Dropdown isOpen={dropdownOpen} toggle={toggle} direction="left">
            <DropdownToggle caret className={cn(st.dropdownButton, 'statistics-wars-dropdown-button-event')}>
                {t('statistics.wars.actions')}
            </DropdownToggle>
            <DropdownMenu className={cn(st.dropdownMenu, 'statistics-wars-dropdown-menu-event')}>
                <Link
                    className={st.link}
                    to={generatePath(ROUTES.WARS_STATS_DETAILS, {
                        lapid,
                    })}
                >
                    <DropdownItem className={cn(st.dropdownItem, 'statistics-wars-dropdown-item-event')}>
                        {t('statistics.wars.actionsButton.details')}
                    </DropdownItem>
                </Link>
                <Link
                    className={st.link}
                    to={generatePath(ROUTES.WARS_STATS_PLAYERS_DETAILS, {
                        lapid,
                    })}
                >
                    <DropdownItem className={cn(st.dropdownItem, 'statistics-wars-dropdown-item-event')}>
                        {t('statistics.wars.actionsButton.players')}
                    </DropdownItem>
                </Link>
            </DropdownMenu>
        </Dropdown>
    );
};

export default DropdownButton;
