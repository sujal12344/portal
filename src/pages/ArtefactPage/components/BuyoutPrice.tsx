import { useMemo } from 'react';
import { Trans } from 'react-i18next';

import { toEggs } from '$shared/domain/amounts';
import { assertInt } from '$shared/utils';

import usePageData from '../hooks/usePageData';
import { fixedCurrency } from '../utils';
import PriceLabel from './PriceLabel';
import { CryptoCurrencyType } from '$shared/types';

const BuyoutPrice = (): JSX.Element => {
    const { artefact: item } = usePageData();
    const itemInstantPrice = useMemo(() => assertInt(item?.auction?.instantPrice, 0), [item?.auction?.instantPrice]);
    const buyoutPrice = useMemo(
        () =>
            fixedCurrency(
                toEggs(itemInstantPrice),
                (item?.auction?.currency as CryptoCurrencyType | undefined) ?? 'WAVES',
            ),
        [itemInstantPrice, item?.auction?.currency],
    );

    return <PriceLabel label={<Trans ns="AnimalPage" i18nKey="auction.buyout_price" />}>{buyoutPrice}</PriceLabel>;
};

export default BuyoutPrice;
