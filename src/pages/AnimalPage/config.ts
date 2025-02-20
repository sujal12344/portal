import { AllAnimalProps, IAnimalsParamsFromGenotype } from '$shared/types/animals';

import { getFPColor, getRarityColor } from '$/components/old-pages/Portfolio/misc';
import { TTagsAnimalData } from '$/types/ui/tags';
import { hasEstimatedFarmingPower, hasFarmingPower } from '$/components/Cards/Animal/typeGuards';
import { ITurtleDetailsLocked } from '$shared/types/turtles';
import { atom } from 'recoil';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: AllAnimalProps;
    parameters: IAnimalsParamsFromGenotype;
}): TTagsAnimalData => {
    const { assetId, issueNumber, canBreed, name } = data;
    const { bgColor, generationName, generationNumber } = parameters;
    const rarity = 'rarity' in data ? data.rarity : undefined;
    let farmingPower = 0;

    if (hasFarmingPower(data)) {
        farmingPower = data.farmingPower;
    } else if (hasEstimatedFarmingPower(data.farmingParams)) {
        farmingPower = data.farmingParams?.estimatedFarmingPower;
    } else {
        farmingPower = (data as ITurtleDetailsLocked).basePower;
    }

    return {
        assetId,
        bgColor,
        canBreed,
        animalNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        farmingPower,
        farmingColor: getFPColor(farmingPower),
        stakedBefore: !!data.basePower,
        rarity,
        rarityColor: getRarityColor(rarity),
    };
};

export const animalPageRefetchAtom = atom<number | undefined>({
    key: 'animal-page.refetch-animal-data',
    default: undefined,
});
