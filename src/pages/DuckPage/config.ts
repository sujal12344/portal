import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';
import { IDuckDetails, IDuckParameters, IDuckType } from '$shared/types';

import { TFarmsWithStats } from '$/hooks/farms';
import { TTagsData } from '$/types/ui/tags';
import { getRarityColor } from '$/components/old-pages/Portfolio/misc';

export const MANTLE_MAX_LEVEL = 119;
export const TRANSACTION_FEE = 0.0075;

export const getCurrentFarmData = (
    farms: CollectiveFarmBalance[] | TFarmsWithStats[],
    farmContract: IDuckType['farmContract'] | undefined,
): CollectiveFarmBalance => farms.filter(({ contract }) => contract === farmContract)[0];

export const getTagsParams = ({ data, parameters }: { data: IDuckDetails; parameters: IDuckParameters }): TTagsData => {
    const { assetId, achievements, canBreed, name, rarity, hunt, huntPower } = data;
    const { bgColor, generationName, generationNumber } = parameters;
    return {
        assetId,
        bgColor,
        canBreed,
        duckNumber: achievements?.n,
        generationName,
        generationNumber,
        name,
        rarity,
        rarityColor: getRarityColor(rarity),
        huntCapacityTotal: hunt ? hunt.totalCapacity : 0,
        huntCapacityLeft: hunt ? Math.max(hunt.totalCapacity - hunt.laidEggs, 0) : 0,
        huntPower,
        farmingPower: data.farmingParams?.farmingPower || 0,
        stakedBefore: data.farmingParams?.stakedBefore !== false,
        houseType: '',
    };
};
