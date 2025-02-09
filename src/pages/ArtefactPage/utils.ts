import { toEggs } from '$shared/domain/amounts';
import type { CryptoCurrencyType } from '$shared/types';

import { formatCryptoCurrency } from '$/services/currencies';
import { descend, prop } from '$/utils/functional';
import { IAssetAuctionBidDataV2 } from '$shared/types/auctions';

export const fixedCurrency = (amount: number, currency: CryptoCurrencyType): string =>
    formatCryptoCurrency(amount, currency, { fractionDigits: 3 });

export const getHighestBid = (bids: IAssetAuctionBidDataV2[]): IAssetAuctionBidDataV2 => {
    const [highestBid] = bids
        .filter((item: IAssetAuctionBidDataV2) => item && item.amount > 0)
        .sort(descend(prop('amount')));

    return highestBid;
};

export const getHighestBidAmount = (bids: IAssetAuctionBidDataV2[], assetName: CryptoCurrencyType): string | null => {
    const highestBid = getHighestBid(bids);

    if (bids.length || !highestBid?.amount) {
        return null;
    }

    return fixedCurrency(toEggs(highestBid.amount as integer), assetName);
};
