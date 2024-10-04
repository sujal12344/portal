import { WAVES_DECIMALS } from '$shared/constants';
import {
    AssetDetails,
    ICachedMarketplaceDuck,
    IMutantDetails,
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
    IWithDuckParams &
    IMutantDetails;

const getDefaultFilters = <T extends TFilteredOffers | TFilteredBidOffers>(
    filters: Filters,
    items: T[] | undefined,
    toEggs: number,
): T[] => {
    const {
        breeding,
        price,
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

    return items
        .filter(({ parameters }) => parameters?.generation && generations.includes(parameters.generation))
        .filter(({ parameters }) => parameters?.color && colors.includes(parameters.color))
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
        .filter(({ auction: { eggSell } }) => {
            const isWavesSell = price.includes('waves');
            const isEggsSell = price.includes('egg');
            const isAllOptions = (isWavesSell && isEggsSell) || (!isWavesSell && !isEggsSell);

            if (isAllOptions) {
                return true;
            }
            if (isWavesSell) {
                return !eggSell;
            }
            if (isEggsSell) {
                return !!eggSell;
            }
            return true;
        })
        .filter(({ rarity }) => rarity === -1 || (rarity >= rarityFrom && rarity <= rarityTo) || rarity === undefined)
        .filter((parameters) => {
            if (parameters.genotype?.length || 0 > 15) {
                const genesMutant = parameters.genotype?.split('-')[1];
                const withDelimiter = genesMutant?.replace(/(.{2})/g, '$1 ');
                const splitStringResult = withDelimiter?.split(' ').filter(Boolean);
                return selectedGenes.some((selectedGene) => splitStringResult?.includes(selectedGene));
            }

            const [, genes] = parameters.name.split('-');
            if (genes.includes('WW')) {
                return true;
            }

            return selectedGenes.some((selectedGene) => genes.includes(selectedGene));
        })
        .filter(({ farmingPower }) =>
            farmingPower ? farmingPower >= farmingPowerFrom && farmingPower <= farmingPowerTo : true,
        );
};

export default getDefaultFilters;
