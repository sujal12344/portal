import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';
import type { Duckling } from '$shared/types';

import babyDuckService from '$/services/api/baby-duck';

export const babyDucksQueryKey = (): string[] => ['baby-duck'];
export const babyDuckQueryKey = (ducklingId: string): string[] => ['baby-duck', ducklingId];

const useBabyDuckDetails = (
    ducklingId: string,
): UseQueryResult<Duckling | null> => // current accepts duckling txId too
    useQuery({
        queryKey: babyDuckQueryKey(ducklingId),
        queryFn: async () => babyDuckService.fetchBabyDuckDetails(ducklingId),
        staleTime: ONE_SECOND,
        refetchOnMount: false,
    });

export default useBabyDuckDetails;
