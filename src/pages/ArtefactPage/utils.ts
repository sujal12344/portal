import { toEggs } from '$shared/domain/amounts';
import type { CryptoCurrencyType, IAuctionBidForAsset } from '$shared/types';

import { formatCryptoCurrency } from '$/services/currencies';
import { descend, prop } from '$/utils/functional';

export const fixedCurrency = (amount: number, currency: CryptoCurrencyType): string =>
    formatCryptoCurrency(amount, currency, { fractionDigits: 3 });

export const getHighestBid = (bids: IAuctionBidForAsset[]): IAuctionBidForAsset => {
    const [highestBid] = bids
        .filter((item: IAuctionBidForAsset) => item && item.amount > 0)
        .sort(descend(prop('amount')));

    return highestBid;
};

export const getHighestBidAmount = (bids: IAuctionBidForAsset[], assetName: CryptoCurrencyType): string | null => {
    const highestBid = getHighestBid(bids);

    if (bids.length || !highestBid?.amount) {
        return null;
    }

    return fixedCurrency(toEggs(highestBid.amount), assetName);
};
