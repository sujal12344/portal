import { VFC } from 'react';
import cn from 'classnames';
import { Link } from 'react-router-dom';

import { roundAmount } from '$shared/domain/amounts';
import DECIMALS from '$shared/domain/decimals';

import { useSpiceBalance } from '$/hooks/balances';
import ROUTES from '$/constants/routes';

import st from './EggBalance.module.scss';

interface Props {
    className?: string;
}

const EggBalance: VFC<Props> = ({ className }) => {
    const { data: balance } = useSpiceBalance();

    return (
        <Link to={ROUTES.BALANCE} className={cn(st.balance, className)}>
            {balance ? roundAmount(balance / DECIMALS.SPICE, 'SPICE') : 0} $SPICE
        </Link>
    );
};

export default EggBalance;
