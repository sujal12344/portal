import React from 'react';

import { BUY_EGGS_URL, BUY_WAVES_URL } from '$/constants';

import MainActionButton from './MainActionButton';

interface Props {
    isEgg: boolean;
}

const BuyViaCardLink = ({ isEgg }: Props): JSX.Element => (
    <MainActionButton title="balance.buttons.buy_with_card" external href={isEgg ? BUY_EGGS_URL : BUY_WAVES_URL} />
);

export default BuyViaCardLink;
