import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import babyDuckService from '$/services/api/baby-duck';
import { Duckling } from '$shared/types';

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
