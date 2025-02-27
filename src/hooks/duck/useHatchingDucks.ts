import { useQuery, UseQueryResult } from 'react-query';

import type { HatchingDuckParams } from '$shared/types';

import incubatorService from '$/services/api/incubator';

export const hatchingDucksQueryKey = (address: addressId): string[] => ['hatching-ducks', address];

const useHatchingDucks = (address: addressId): UseQueryResult<HatchingDuckParams[]> =>
    useQuery(hatchingDucksQueryKey(address), async () => incubatorService.fetchHatchingAnimalParams(address), {
        staleTime: Infinity,
    });

export default useHatchingDucks;
