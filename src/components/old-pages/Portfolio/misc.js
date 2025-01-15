export const PerchColor = {
    Y: 'Y',
    G: 'G',
    R: 'R',
    B: 'B',
};

export const getRarityColor = (rarity) => {
    let rarityColor = 'bg-rarity-low';

    if (rarity === 100) {
        rarityColor = 'bg-rarity-full';
    } else if (rarity > 70) {
        rarityColor = 'bg-rarity-high';
    } else if (rarity >= 30) {
        rarityColor = 'bg-rarity-medium';
    }

    return rarityColor;
};

export const getFPColor = (rarity) => {
    let rarityColor = 'bg-rarity-low';

    if (rarity <= 338) {
        rarityColor = 'bg-rarity-medium';
    } else if (rarity < 1140) {
        rarityColor = 'bg-rarity-high';
    } else {
        rarityColor = 'bg-rarity-full';
    }

    return rarityColor;
};
export const getRarityName = (rarity, t) => {
    let rarityName = t('common.rarity.common');
    if (rarity === 100) {
        rarityName = t('common.rarity.unique');
    } else if (rarity > 70) {
        rarityName = t('common.rarity.very_rare');
    } else if (rarity > 30) {
        rarityName = t('common.rarity.rare');
    }
    return rarityName;
};

export const allMutantFarmData = (mutants) => {
    const mutantsToClaim = {
        EGG: 0,
        VEGG: 0,
        SPICE: 0,
        FEED: 0,
    };
    let userMutantsFarmingPower = 0;
    let globalMutantsFarmingPower = 0;

    mutants.forEach((mutant) => {
        if (mutant.farmingParams) {
            Object.entries(mutant.farmingParams).forEach(([key, value]) => {
                if (value && typeof value === 'object' && 'toClaim' in value) {
                    mutantsToClaim[key] += value.toClaim;
                }
            });

            globalMutantsFarmingPower = mutant.farmingParams.EGG.globalFarmingPower;
        }

        if (mutant.farmingPower) {
            userMutantsFarmingPower += mutant.farmingPower;
        }
    });

    return {
        totalToClaim: mutantsToClaim,
        userMutantsFarmingPower,
        userShareMutantsFarmingPower: ((userMutantsFarmingPower / globalMutantsFarmingPower) * 100).toFixed(2),
        globalMutantsFarmingPower,
    };
};
