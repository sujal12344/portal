import { useQuery, type UseQueryResult } from 'react-query';

import type { Duckling } from '$shared/types';
import { ONE_SECOND } from '$shared/constants';

import babyDuckService from '$/services/api/baby-duck';

export const babyDucksQueryKey = (): string[] => ['baby-duck'];
export const babyDuckQueryKey = (ducklingId: ducklingId): string[] => ['baby-duck', ducklingId];

const useBabyDuckDetails = (ducklingId: ducklingId): UseQueryResult<Duckling> =>
    useQuery(babyDuckQueryKey(ducklingId), () => babyDuckService.fetchBabyDuckDetails(ducklingId), {
        staleTime: ONE_SECOND,
        refetchOnMount: false,
    });

export default useBabyDuckDetails;
