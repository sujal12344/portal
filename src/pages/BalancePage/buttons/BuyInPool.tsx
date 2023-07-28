import React from 'react';

import { ROUTES } from '$/constants';

import MainActionButton from './MainActionButton';

const BuyInPool = (): JSX.Element => <MainActionButton title="balance.buttons.buy_in_pool" href={ROUTES.POOL} />;

export default BuyInPool;
