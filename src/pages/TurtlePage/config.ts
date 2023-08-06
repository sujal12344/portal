import { ITurtleParameters, ITurtlesDetails } from '$shared/types';

import { TTagsData } from '$/types/ui/tags';
import { getRarityColor } from '$/components/old-pages/Portfolio/misc';

export const MANTLE_MAX_LEVEL = 119;
export const TRANSACTION_FEE = 0.0075;

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: ITurtlesDetails;
    parameters: ITurtleParameters;
}): TTagsData => {
    const { assetId, canBreed, name, rarity } = data;
    const { bgColor, generationName, generationNumber } = parameters;

    return {
        assetId,
        bgColor,
        canBreed,
        generationName,
        generationNumber,
        name,
        rarity,
        rarityColor: getRarityColor(rarity),
    };
};
