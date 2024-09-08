import { IAnimalsParamsFromGenotype } from '$shared/types/animals';
import { ITurtleDetailsV2 } from '$shared/types/turtles';

import { TTagsTurtleData } from '$/types/ui/tags';
import { getFPColor } from '$/components/old-pages/Portfolio/misc';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: ITurtleDetailsV2;
    parameters: IAnimalsParamsFromGenotype;
}): TTagsTurtleData => {
    const { assetId, issueNumber, canBreed, name, basePower } = data;
    const { bgColor, generationName, generationNumber } = parameters;
    return {
        assetId,
        bgColor,
        canBreed,
        animalNumber: issueNumber,
        generationName,
        generationNumber,
        name,
        farmingPower: basePower,
        farmingColor: getFPColor(basePower),
    };
};
