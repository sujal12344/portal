import ducksService from '$/services/api/ducks';

import { EDealTypes, EMarketplaceSorting, IWithDuckParams, WithUsdAuctionData } from '../types';

const { INITIAL_PRICE, BUYOUT_PRICE } = EMarketplaceSorting;

export const getOrderBy = (dealType: EDealTypes): EMarketplaceSorting => {
    return dealType === EDealTypes.INSTANT ? BUYOUT_PRICE : INITIAL_PRICE;
};

interface WithAuctionData {
    auction: {
        eggSell: boolean;
        instantPrice: number;
        startPrice: number;
        highestBid: number;
    };
}

export const enrichAssetData = <T extends WithAuctionData>(
    wavesPrice: number | undefined,
    eggPrice: number | undefined,
    item: T,
): T & WithUsdAuctionData => {
    const {
        auction,
        auction: { eggSell, instantPrice, startPrice, highestBid },
    } = item;

    const currencyPrice = (eggSell ? eggPrice : wavesPrice) || 0;

    return {
        ...item,
        auction: {
            ...auction,
            instantPriceUsd: instantPrice * currencyPrice,
            startPriceUsd: startPrice * currencyPrice,
            highestBidUsd: highestBid * currencyPrice,
        },
    };
};

export const enrichOfferData = <T extends { name: string } & WithAuctionData>(
    wavesPrice: number | undefined,
    eggPrice: number | undefined,
    offer: T,
): T & WithUsdAuctionData & IWithDuckParams => {
    const enrichedOffer = ducksService.isDuck(offer)
        ? {
              ...offer,
              parameters: ducksService.getDuckParametersFromGenotype(offer.name),
          }
        : offer;

    return enrichAssetData(wavesPrice, eggPrice, enrichedOffer);
};
