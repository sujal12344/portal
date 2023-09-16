import { ITurtleParameters, ITurtlesDetails } from '$shared/types';

import { TTagsTurtleData } from '$/types/ui/tags';
import { getFPColor } from '$/components/old-pages/Portfolio/misc';

export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: ITurtlesDetails;
    parameters: ITurtleParameters;
}): TTagsTurtleData => {
    const { assetId, achievements, canBreed, name, farmingPower } = data;
    const { bgColor, generationName, generationNumber } = parameters;

    return {
        assetId,
        bgColor,
        canBreed,
        turtleNumber: achievements?.n,
        generationName,
        generationNumber,
        name,
        farmingPower,
        farmingColor: getFPColor(farmingPower),
    };
};
