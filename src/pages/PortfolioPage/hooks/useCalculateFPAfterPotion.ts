import farmingService from '$/services/api/farming';
import { AllAnimalProps } from '$shared/types/animals';
import { IDuckDetailsLocked } from '$shared/types/ducks';
import { useQuery, UseQueryResult } from 'react-query';

const useCalculateFPAfterPotionQueryKey = (number: number) => ['calculate-fp-after-potion', number];

const useCalculateFPAfterPotion = (
    animals: AllAnimalProps[] = [],
    options: { isEnabled?: boolean },
): UseQueryResult<Array<AllAnimalProps & { estimatedBasePowerFromHeight: number }> | undefined> => {
    return useQuery(
        useCalculateFPAfterPotionQueryKey(
            Array.isArray(animals) ? animals.reduce((acc, value) => acc + value.issueNumber, 0) : 0,
        ),
        async () => {
            const ducksForPotion = animals?.filter((nft) => nft.basePower && nft.locks.length === 0);
            return await farmingService.calcEstimatedFarmingPowerFromHeight(ducksForPotion as IDuckDetailsLocked[]);
        },
        { enabled: options.isEnabled },
    );
};

export default useCalculateFPAfterPotion;
