import React from 'react';

import { BuyViaCryptoButton, DepositLink, BuyViaCardLink } from './buttons';
import classes from './BalancePage.module.scss';

interface Props {
    isEgg: boolean;
    isWaves: boolean;
}

const TokenBalanceItemControls = ({ isEgg, isWaves }: Props): JSX.Element => (
    <div className={classes.controls}>
        {isEgg && <BuyViaCryptoButton />}

        {isWaves && <DepositLink />}

        {(isEgg || isWaves) && <BuyViaCardLink isEgg={isEgg} />}
    </div>
);

export default TokenBalanceItemControls;
