import auctionService from '$/services/api/auctions';
import oracleService from '$/services/api/oracle';
import pricesAndBalanceService from '$/services/api/prices-and-balance';
import { EGG_DECIMALS, GENE_SPEC_MOVES, ONE_MINUTE } from '$shared/constants';
import { ICachedMarketplace } from '$shared/types';
import { ICachedMarketplaceDuckV2, IDuckStrategy } from '$shared/types/marketplaces';
import { useQuery, UseQueryResult } from 'react-query';
import farmingService from '$/services/api/farming';
import { fixFloat } from '$/utils/formatNumber';
import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '../useAuth';
import useDappStatic from '../dapp/useDappStatic';

const getDucksMarketplaceStrategy = async (
    animal: ICachedMarketplaceDuckV2,
    options: {
        perchFee: number;
        wavesPrice: number;
        eggPrice: number;
        perches: { [key: string]: number };
        userHasAvailableGlasses: boolean;
        glassesPrice: number;
    },
): Promise<IDuckStrategy> => {
    const { perchFee, glassesPrice, wavesPrice, eggPrice, perches, userHasAvailableGlasses } = options;

    const userHasCurrentColorPerch =
        Object.keys(perches).some((perch) => perch === animal.name.split('-')[2][1]) ||
        (Object.values(perches).some((perch) => perch > 0) && animal.name.endsWith('JU'));

    const wavesPriceInEgg = wavesPrice / eggPrice;
    const perchPriceInWaves = (perchFee / EGG_DECIMALS) * wavesPriceInEgg;
    const glassesPriceInWaves = (glassesPrice / EGG_DECIMALS) * wavesPriceInEgg;

    const auctionPriceRaw = animal.auction.instantPrice / 1e8;
    const auctionCurrency = animal.auction.currency;

    let basePrice: number;
    let perchPrice: number;
    let glassesPriceConverted: number;
    let totalPerchPrice: number;
    let payback: number;
    let paybackWithPerch: number;
    let priceWithGlasses: number;
    let paybackWithGlasses: number;

    if (auctionCurrency === 'WAVES') {
        basePrice = auctionPriceRaw;
        perchPrice = perchPriceInWaves;
        glassesPriceConverted = glassesPriceInWaves;
        totalPerchPrice = basePrice + perchPrice;
        priceWithGlasses = basePrice + glassesPriceConverted;
        payback = (basePrice * wavesPriceInEgg) / Number(animal.eggProduction);
        paybackWithPerch = (totalPerchPrice * wavesPriceInEgg) / Number(animal.eggProduction);
        paybackWithGlasses = (priceWithGlasses * wavesPriceInEgg) / Number(animal.eggProduction);
    } else {
        basePrice = auctionPriceRaw;
        perchPrice = perchFee / EGG_DECIMALS;
        glassesPriceConverted = glassesPrice / EGG_DECIMALS;
        totalPerchPrice = basePrice + perchPrice;
        priceWithGlasses = basePrice + glassesPriceConverted;
        payback = basePrice / Number(animal.eggProduction);
        paybackWithPerch = totalPerchPrice / Number(animal.eggProduction);
        paybackWithGlasses = priceWithGlasses / Number(animal.eggProduction);
    }

    const duckWarsCards = Object.entries(GENE_SPEC_MOVES)
        .filter(([_, value]) => {
            const hasGeneMatch = Object.keys(value).some((key) => animal.genotype.includes(key));
            const hasGenerationMatch = value.generation && value.generation === animal.name.split('-')[2][0];
            const hasAchievementMatch = value.achievement && animal.achievements.includes(value.achievement);
            return hasGeneMatch || hasGenerationMatch || hasAchievementMatch;
        })
        .map(([key]) => key);

    return {
        collection: animal.achievements.length > 0 || animal.name.split('-')[2].endsWith('JU'),
        duckWarsCards,
        estReward: Number(animal.eggProduction),
        payback: Math.ceil(payback),
        estpayback: fixFloat(payback, { maxDecimals: 2 }),
        farming: {
            userHasCurrentColorPerch,
            price: basePrice,
            priceWithPerch: totalPerchPrice,
            farmingPower: animal.farmingParams?.estimatedFarmingPower || animal.farmingPower,
            paybackWithPerch: fixFloat(paybackWithPerch, { maxDecimals: 2 }),
        },
        duckHunt: {
            eggsPerDay: animal.hunt.dailyLimit,
            userHasAvailableGlasses,
            priceWithGlasses,
            total: `${animal.hunt.totalCapacity - animal.hunt.laidEggs}/${animal.hunt.totalCapacity}`,
            paybackWithGlasses: fixFloat(paybackWithGlasses, { maxDecimals: 2 }),
        },
    };
};

export const marketplaceOffersQueryKeyV2 = ['marketplace-offers-v2'];

const useMarketplaceOffersV2 = (): UseQueryResult<ICachedMarketplace> => {
    const { userAddress } = useAuth();
    const { data: glassesPrice = 0 } = useDappStatic(duckHuntService, 'accessItemPrice');

    return useQuery(
        marketplaceOffersQueryKeyV2,
        async () => {
            const perchFee = await oracleService.getStatic('perchFee');
            const wavesPrice = await pricesAndBalanceService.getWavesPrice();
            const eggPrice = await pricesAndBalanceService.getEggPrice();
            const perches = await farmingService.getEmptyPerches(userAddress);
            const userHasAvailableGlasses = await duckHuntService.fetchAvailableItemsNumber(userAddress);

            return auctionService.fetchCachedMarketplaceV2(getDucksMarketplaceStrategy, {
                perchFee,
                wavesPrice,
                eggPrice,
                perches,
                userHasAvailableGlasses: userHasAvailableGlasses > 0,
                glassesPrice,
            });
        },
        {
            staleTime: ONE_MINUTE,
        },
    );
};

export default useMarketplaceOffersV2;
