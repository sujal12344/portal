import React from 'react';

import { BuyViaCryptoButton, DepositLink, BuyInPool } from './buttons';
import classes from './BalancePage.module.scss';

interface Props {
    isEgg: boolean;
    isWaves: boolean;
}

const TokenBalanceItemControls = ({ isEgg, isWaves }: Props): JSX.Element => (
    <div className={classes.controls}>
        {isEgg && <BuyViaCryptoButton />}

        {isWaves && <DepositLink />}

        {(isEgg || isWaves) && <BuyInPool />}
    </div>
);

export default TokenBalanceItemControls;
