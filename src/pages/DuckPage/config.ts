import { getAddress } from '$shared/domain/constants';
import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';
import { IDuckParameters, IDuckType, type WithHuntParams } from '$shared/types';
import { IDuckDetailsLocked, IDuckDetailsV2 } from '$shared/types/ducks';
import { WithRentalParams } from '$shared/types/hunt';

import { getRarityColor } from '$/components/old-pages/Portfolio/misc';
import { TFarmsWithStats } from '$/hooks/farms';
import { TTagsData } from '$/types/ui/tags';
import { atom } from 'recoil';
import { IAnimalsParamsFromGenotype } from '$shared/types/animals';

export interface DuckTabsProps {
    data: IDuckDetailsV2 & WithHuntParams & WithRentalParams & IDuckDetailsLocked;
}

export const MANTLE_MAX_LEVEL = 340;
export const TRANSACTION_FEE = 0.0075;

export const getCurrentFarmData = (
    farms: CollectiveFarmBalance[] | TFarmsWithStats[],
    farmContract: IDuckType['farmContract'] | undefined,
): CollectiveFarmBalance => farms.filter(({ contract }) => contract === farmContract)[0];

export const getTagsParams = ({
    data,
    parameters,
}: {
    data: IDuckDetailsV2 & WithHuntParams & WithRentalParams;
    parameters: IAnimalsParamsFromGenotype;
}): TTagsData => {
    const { assetId, canBreed, name, rarity, hunt, huntPower, locks } = data;
    const { bgColor, generationName, generationNumber } = parameters;

    let house: { title: string; value: number } | null = null;
    const megaHouse = getAddress('MEGA_DUCK_HOUSE_DAPP');
    const duckHouse = getAddress('DUCK_HOUSE_DAPP');
    const xmasStable = getAddress('XMAS_STBLE_DAPP');
    // TODO. we should handle this more gracefully on other places, maybe extract it, and subclass it where we need this info
    if (locks) {
        for (const lock of locks)
            if (lock.dApp === megaHouse) {
                house = { title: 'MEGA DUCK HOUSE', value: 15 };
            } else if (lock.dApp === duckHouse) {
                house = { title: 'DUCK HOUSE', value: 30 };
            } else if (lock.dApp === xmasStable) {
                house = { title: 'XMAS STABLE', value: 5 };
            }
    }

    return {
        assetId,
        bgColor,
        canBreed,
        duckNumber: data.issueNumber,
        generationName,
        generationNumber,
        name,
        rarity,
        rarityColor: getRarityColor(rarity),
        huntCapacityTotal: hunt ? hunt.totalCapacity : 0,
        huntCapacityLeft: hunt ? Math.max(hunt.totalCapacity - hunt.laidEggs, 0) : 0,
        huntPower,
        farmingPower: data.farmingPower || data.farmingParams?.estimatedFarmingPower || 0,
        stakedBefore: !!data.basePower,
        houseType: house,
    };
};

export const duckPageRefetchAtom = atom<number | undefined>({
    key: 'duck-page.refetch-duck-data',
    default: undefined,
});
