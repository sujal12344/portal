import { FC, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, generatePath } from 'react-router-dom';
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap';

import { ROUTES } from '$/constants';

import st from '../../DuckWarsStatistics.module.css';

interface Props {
    lapid: string;
}

const DropdownButton: FC<Props> = ({ lapid }) => {
    const { t } = useTranslation();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const toggle = () => setDropdownOpen(!dropdownOpen);
    return (
        <Dropdown isOpen={dropdownOpen} toggle={toggle} direction="left">
            <DropdownToggle caret className={st.dropdownButton}>
                {t('statistics.wars.actions')}
            </DropdownToggle>
            <DropdownMenu className={st.dropdownMenu}>
                <Link
                    className={st.link}
                    to={generatePath(ROUTES.WARS_STATS_DETAILS, {
                        lapid,
                    })}
                >
                    <DropdownItem className={st.dropdownItem}>
                        {t('statistics.wars.actionsButton.details')}
                    </DropdownItem>
                </Link>
                <Link
                    className={st.link}
                    to={generatePath(ROUTES.WARS_STATS_PLAYERS_DETAILS, {
                        lapid,
                    })}
                >
                    <DropdownItem className={st.dropdownItem}>
                        {t('statistics.wars.actionsButton.players')}
                    </DropdownItem>
                </Link>
            </DropdownMenu>
        </Dropdown>
    );
};

export default DropdownButton;
