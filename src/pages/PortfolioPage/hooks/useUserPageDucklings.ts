import { useQuery, UseQueryResult } from 'react-query';

import { ONE_HOUR } from '$shared/constants';
import { Duckling } from '$shared/types';

import babyDuckService from '$/services/api/baby-duck';

const ducklingsUserPageQueryKey = (userAddress: string) => ['user-page-ducklings', userAddress];

const useUserPageDucklings = (userAddress: string): UseQueryResult<Duckling[]> =>
    useQuery(ducklingsUserPageQueryKey(userAddress), () => babyDuckService.fetchBabyDucksForAddress(userAddress), {
        staleTime: ONE_HOUR,
        keepPreviousData: true,
        select(data) {
            return data as Duckling[];
        },
    });

export default useUserPageDucklings;
