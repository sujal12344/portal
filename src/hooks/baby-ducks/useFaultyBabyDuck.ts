import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import babyDuckService from '$/services/api/baby-duck';
import { FaultyDuckling } from '$shared/types/ducklings';

const useFaultyBabyDuck = (): UseQueryResult<FaultyDuckling[], unknown> =>
    useQuery({
        queryKey: ['faulty-ducklings', 'entity'],
        queryFn: async () => babyDuckService.fetchFaultyBabyDucks(),
        staleTime: ONE_SECOND,
    });

export default useFaultyBabyDuck;
