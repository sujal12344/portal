import { IAnimalsDetails, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import { TTagsAnimalData } from '$/types/ui/tags';
import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: IAnimalsDetails;
    parameters: IAnimalsParamsFromGenotype;
}): TTagsAnimalData => {
    const { assetId, issueNumber, canBreed, name, farmingPower, onFarming, rarity } = data;
    const { bgColor, generationName, generationNumber } = parameters;

    return {
        assetId,
        bgColor,
        canBreed,
        animalNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        farmingPower: data.farmingParams?.farmingPower ?? 0,
        farmingColor: getFPColor(farmingPower),
        stakedBefore: onFarming || data.farmingParams?.stakedBefore,
        rarity,
        rarityColor: getRarityColor(rarity),
    };
};
