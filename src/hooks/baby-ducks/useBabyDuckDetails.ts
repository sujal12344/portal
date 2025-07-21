import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import babyDuckService from '$/services/api/baby-duck';

export const babyDucksQueryKey = (): string[] => ['baby-duck'];
export const babyDuckQueryKey = (ducklingId: ducklingId): string[] => ['baby-duck', ducklingId];

const useBabyDuckDetails = (ducklingId: ducklingId) =>
    useQuery({
        queryKey: babyDuckQueryKey(ducklingId),
        queryFn: async () => babyDuckService.fetchBabyDuckDetails(ducklingId),
        staleTime: ONE_SECOND,
        refetchOnMount: false,
    });

export default useBabyDuckDetails;
