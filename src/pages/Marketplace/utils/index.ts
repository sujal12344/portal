import { AssetDetails } from '$shared/types';

import caninesService from '$/services/api/canines';
import ducksService from '$/services/api/ducks';
import felinesService from '$/services/api/felines';
import mutantsService from '$/services/api/mutants';
import turtlesService from '$/services/api/turtles';

import { EDealTypes, EMarketplaceSorting, IWithDuckParams, WithUsdAuctionData } from '../types';

const { INITIAL_PRICE, BUYOUT_PRICE } = EMarketplaceSorting;

export const getOrderBy = (dealType: EDealTypes): EMarketplaceSorting =>
    dealType === EDealTypes.INSTANT ? BUYOUT_PRICE : INITIAL_PRICE;

interface WithAuctionData {
    auction: {
        currency: string;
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
        auction: { currency, instantPrice, startPrice, highestBid },
    } = item;

    const eggSell = currency !== 'WAVES';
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

export const enrichOfferData = <T extends { name: string; assetDetails?: AssetDetails } & WithAuctionData>(
    wavesPrice: number | undefined,
    eggPrice: number | undefined,
    offer: T,
): T & WithUsdAuctionData & IWithDuckParams => {
    let enrichedOffer = offer;

    if (ducksService.isDuck(offer)) {
        enrichedOffer = {
            ...offer,
            parameters: ducksService.getDuckParametersFromGenotype(offer.name),
        };
    }

    if (turtlesService.isAnimal(offer)) {
        enrichedOffer = {
            ...offer,
            parameters: turtlesService.getAnimalParametersFromGenotype(offer.name),
        };
    }

    if (caninesService.isAnimal(offer)) {
        enrichedOffer = {
            ...offer,
            parameters: caninesService.getAnimalParametersFromGenotype(offer.name),
        };
    }

    if (felinesService.isAnimal(offer)) {
        enrichedOffer = {
            ...offer,
            parameters: felinesService.getAnimalParametersFromGenotype(offer.name),
        };
    }

    if (offer.assetDetails && mutantsService.isMutant(offer.assetDetails)) {
        enrichedOffer = {
            ...offer,
            parameters: mutantsService.getAnimalParametersFromGenotype(offer.assetDetails.description),
        };
    }

    return enrichAssetData(wavesPrice, eggPrice, enrichedOffer);
};
