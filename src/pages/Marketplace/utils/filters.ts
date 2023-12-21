import iterate from 'iterare';

import { WAVES_DECIMALS } from '$shared/constants';
import {
    AssetDetails,
    ICachedMarketplaceDuck,
    WithAchievements,
    WithAuctionDetails,
    WithFertility,
    WithRarityParams,
} from '$shared/types';
import { WithFarmPowerParams } from '$shared/types/turtles';

import { Filters } from '../state/filters';
import { MAX_BUDGET_TO, MAX_FARM_POWER_TO } from '../constants';
import { IWithDuckParams, WithUsdAuctionData } from '../types';

type TFilteredOffers = ICachedMarketplaceDuck & WithUsdAuctionData & IWithDuckParams;
type TFilteredBidOffers = AssetDetails &
    WithFertility &
    WithRarityParams &
    WithFarmPowerParams &
    WithAchievements &
    WithAuctionDetails &
    WithUsdAuctionData &
    IWithDuckParams;

const getDefaultFilters = <T extends TFilteredOffers | TFilteredBidOffers>(
    filters: Filters,
    items: T[] | undefined,
    toEggs: number,
): T[] => {
    const {
        breeding,
        budgetFrom = 0,
        budgetTo = MAX_BUDGET_TO,
        farmingPowerFrom = 0,
        farmingPowerTo = MAX_FARM_POWER_TO,
        colors,
        generations,
        hasAchievements,
        rarityFrom = 0,
        rarityTo = 100,
        selectedGenes,
    } = filters;

    if (!items) {
        return [];
    }
    return iterate(items)
        .filter(({ parameters }) => !parameters || generations.includes(parameters.generation))
        .filter(({ parameters }) => !parameters || colors.includes(parameters.color))
        .filter(({ auction: { eggSell, instantPrice } }) => {
            const priceInWaves = eggSell ? instantPrice / toEggs : instantPrice;
            const price = priceInWaves / WAVES_DECIMALS;

            if (budgetTo === MAX_BUDGET_TO) {
                return price >= budgetFrom;
            }

            return price >= budgetFrom && price <= budgetTo;
        })
        .filter(({ achievements: itemAchievements }) => {
            if (!itemAchievements) {
                return true;
            }

            const achievements = itemAchievements.a || [];

            return (
                (hasAchievements.includes('yes') && achievements.length > 0) ||
                (hasAchievements.includes('no') && achievements.length === 0)
            );
        })
        .filter(({ canBreed }) => {
            const isCanBreed = breeding.includes('canBreed');
            const isSterile = breeding.includes('sterile');

            if ((isCanBreed && isSterile) || (!isCanBreed && !isSterile)) {
                return true;
            }

            return isCanBreed === canBreed;
        })
        .filter(({ rarity }) => rarity === -1 || (rarity >= rarityFrom && rarity <= rarityTo) || rarity === undefined)
        .filter(({ name }) => {
            const [, genes] = name.split('-');

            if (genes.includes('WW')) {
                return true;
            }

            return selectedGenes.some((selectedGene) => genes.includes(selectedGene));
        })
        .filter(({ farmingPower }) =>
            farmingPower ? farmingPower >= farmingPowerFrom && farmingPower <= farmingPowerTo : true,
        )
        .toArray();
};

export default getDefaultFilters;
