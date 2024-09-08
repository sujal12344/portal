import { IAnimalDetailsV2, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import { TTagsAnimalData } from '$/types/ui/tags';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: IAnimalDetailsV2;
    parameters: IAnimalsParamsFromGenotype;
}): TTagsAnimalData => {
    const { assetId, issueNumber, canBreed, name, farmingPower, oldRarity } = data;
    const { bgColor, generationName, generationNumber } = parameters;

    return {
        assetId,
        bgColor,
        canBreed,
        animalNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        farmingPower: farmingPower || data.farmingParams?.estimatedFarmingPower || 0,
        farmingColor: getFPColor(farmingPower),
        stakedBefore: !!farmingPower || data.farmingParams?.stakedBefore,
        rarity: oldRarity,
        rarityColor: getRarityColor(oldRarity),
    };
};
