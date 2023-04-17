import React from 'react';

import { DEPOSIT_WAVES_URL } from '$/constants';

import MainActionButton from './MainActionButton';

const DepositLink = (): JSX.Element => (
    <MainActionButton title="balance.buttons.deposit" external href={DEPOSIT_WAVES_URL} />
);

export default DepositLink;
