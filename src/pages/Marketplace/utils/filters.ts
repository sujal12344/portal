import { WAVES_DECIMALS } from '$shared/constants';
import {
    ICachedMarketplaceAnimalV2,
    ICachedMarketplaceDuckV2,
    ICachedMarketplaceTurtleV2,
} from '$shared/types/marketplaces';

import { MAX_BUDGET_TO, MAX_FARM_POWER_TO } from '../constants';
import { Filters } from '../state/filters';

type TFilteredOffers = ICachedMarketplaceAnimalV2 | ICachedMarketplaceDuckV2 | ICachedMarketplaceTurtleV2;

const getDefaultFilters = <T extends TFilteredOffers>(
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
        hasAchievements,
        rarityFrom = 0,
        rarityTo = 100,
        selectedGenes,
        generations,
        colors,
    } = filters;

    if (!items) {
        return [];
    }

    return items
        .filter(({ auction: { currency, instantPrice } }) => {
            const priceInWaves = currency !== 'WAVES' ? instantPrice / toEggs : instantPrice;
            const price = priceInWaves / WAVES_DECIMALS;
            if (budgetTo === MAX_BUDGET_TO) {
                return price >= budgetFrom;
            }

            return price >= budgetFrom && price <= budgetTo;
        })
        .filter(
            ({ achievements }) =>
                (hasAchievements.includes('yes') && achievements.length > 0) ||
                (hasAchievements.includes('no') && achievements.length === 0),
        )
        .filter(({ canBreed }) => {
            const isCanBreed = breeding.includes('canBreed');
            const isSterile = breeding.includes('sterile');

            if ((isCanBreed && isSterile) || (!isCanBreed && !isSterile)) {
                return true;
            }

            return isCanBreed === canBreed;
        })
        .filter(({ auction: { currency } }) => {
            const isWavesSell = price.includes('waves');
            const isEggsSell = price.includes('egg');
            const isAllOptions = (isWavesSell && isEggsSell) || (!isWavesSell && !isEggsSell);

            if (isAllOptions) {
                return true;
            }
            if (isWavesSell) {
                return currency === 'WAVES';
            }
            if (isEggsSell) {
                return currency !== 'WAVES';
            }
            return true;
        })
        .filter(
            (item) => ('rarity' in item && item.rarity >= rarityFrom && item.rarity <= rarityTo) || !('rarity' in item), // turtles doesn't have rarity prop.
        )
        .filter((parameters) => {
            const genotype = parameters.name.split('-')[1];
            if (genotype.length === 16) {
                const genesMutant = genotype
                    ?.split('-')[1]
                    .split('')
                    .filter((_, ind) => ind % 2 === 1)
                    .join('');
                return selectedGenes.some((selectedGene) => genesMutant?.includes(selectedGene));
            }

            const [, genes] = parameters.name.split('-');
            if (genes.includes('WW')) {
                return true;
            }

            return selectedGenes.some((selectedGene) => genes.includes(selectedGene));
        })
        .filter(({ genotype }) => generations.includes(genotype.split('-')[1]))
        .filter((parameters) => {
            const selectedColor = parameters.name.split('-')[2][1];
            return colors.some((color) => color === selectedColor);
        })
        .filter((item) =>
            'farmingPower' in item
                ? item.farmingPower >= farmingPowerFrom && item.farmingPower <= farmingPowerTo
                : true,
        );
};

export default getDefaultFilters;
