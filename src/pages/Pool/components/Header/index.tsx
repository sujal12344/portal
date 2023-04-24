import { FC } from 'react';
import { useTranslation } from 'react-i18next';

import pool from '$/assets/sprite/pool.svg';
import Icon from '$/components/common/Icon';
import Button from '$/components/common/Button';

import st from './Header.module.css';

const Header: FC = () => {
    const { t } = useTranslation();

    return (
        <div className={st.header}>
            <div className={st.right}>
                <Icon className={st.icon} item={pool} />
                <h3 className={st.text}>EGG / SPICE / Waves</h3>
            </div>
            <Button className={st.button} color="yellow" onClick={() => {}}>
                {t('pool.header.trade')}
            </Button>
        </div>
    );
};

export default Header;
