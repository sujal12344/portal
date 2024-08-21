import { FC, useState } from 'react';
import { Link, generatePath } from 'react-router-dom';
import { Dropdown, DropdownItem, DropdownMenu, DropdownToggle } from 'reactstrap';
import { useTranslation } from 'react-i18next';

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
            <DropdownToggle caret color="dark">
                <span className="material-symbols-outlined">{t('statistics.wars.actions')}</span>
            </DropdownToggle>
            <DropdownMenu dark>
                <Link
                    className={st.link}
                    to={generatePath(ROUTES.WARS_STATS_DETAILS, {
                        lapid,
                    })}
                >
                    <DropdownItem>{t('statistics.wars.actionsButton.details')}</DropdownItem>
                </Link>
                <Link
                    className={st.link}
                    to={generatePath(ROUTES.WARS_STATS_PLAYERS_DETAILS, {
                        lapid,
                    })}
                >
                    <DropdownItem>{t('statistics.wars.actionsButton.players')}</DropdownItem>
                </Link>
            </DropdownMenu>
        </Dropdown>
    );
};

export default DropdownButton;
