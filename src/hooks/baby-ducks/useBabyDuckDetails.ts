import { useQuery, type UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { Duckling } from '$shared/types';

import babyDuckService from '$/services/api/baby-duck';

export const babyDucksQueryKey = (): string[] => ['baby-duck'];
export const babyDuckQueryKey = (ducklingId: ducklingId): string[] => ['baby-duck', ducklingId];

const useBabyDuckDetails = (
    ducklingId: ducklingId,
): UseQueryResult<Duckling> => // current accepts duckling txId too
    useQuery(babyDuckQueryKey(ducklingId), async () => babyDuckService.fetchBabyDuckDetails(ducklingId), {
        staleTime: ONE_SECOND,
        refetchOnMount: false,
    });

export default useBabyDuckDetails;
