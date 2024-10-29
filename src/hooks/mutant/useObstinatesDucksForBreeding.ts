import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_MINUTE } from '$shared/constants';
import { IDuckDetailsV2 } from '$shared/types/ducks';

import ducksService from '$/services/api/ducks';

export const obstinateDucksForBreedingQueryKey = (userAddress: addressId): string[] => [
    'ducks-obstinate-for-breeding',
    userAddress,
];

const useObstinateDucksForBreeding = (userAddress: addressId): UseQueryResult<IDuckDetailsV2[]> =>
    useQuery(
        obstinateDucksForBreedingQueryKey(userAddress),
        async () => {
            const ducks = await ducksService.fetchUserPageDucksV2(userAddress);
            const filterObstinateDucks = ducks.filter(
                (duck) => !duck.onSale && !duck.onFarming && duck.canBreed && ducksService.isLastGeneration(duck.name),
            );
            return filterObstinateDucks;
        },
        { staleTime: ONE_MINUTE },
    );

export default useObstinateDucksForBreeding;
