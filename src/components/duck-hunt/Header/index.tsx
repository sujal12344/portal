import { VFC } from 'react';

import DECIMALS from '$shared/domain/decimals';
import { roundAmount } from '$shared/domain/amounts';

import { useSpiceBalance } from '$/hooks/balances';

import ProfileLink from '../ProfileLink';
import st from './Header.module.scss';

const Header: VFC = () => {
    const { data: spicesBalance = 0 } = useSpiceBalance();

    return (
        <header className={st.header}>
            <div className={st.balance}>{roundAmount(spicesBalance / DECIMALS.SPICE, 'SPICE')} $SPICE</div>

            <ProfileLink />
        </header>
    );
};

export default Header;
