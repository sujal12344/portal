import React, { useMemo } from 'react';
import { Trans } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { assertInt } from '$shared/utils';

import usePageData from '../hooks/usePageData';
import { fixedCurrency } from '../utils';
import PriceLabel from './PriceLabel';

const BuyoutPrice = (): JSX.Element => {
    const { artefact: item } = usePageData();
    const itemInstantPrice = useMemo(() => assertInt(item?.instantPrice, 0), [item?.instantPrice]);
    const buyoutPrice = useMemo(
        () => fixedCurrency(toEggs(itemInstantPrice), item?.eggSell ? 'EGG' : 'WAVES'),
        [itemInstantPrice, item?.eggSell],
    );

    return <PriceLabel label={<Trans i18nKey="duckpage.auction.buyout_price" />}>{buyoutPrice}</PriceLabel>;
};

export default BuyoutPrice;
