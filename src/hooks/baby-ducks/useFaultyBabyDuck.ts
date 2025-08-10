import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';
import { FaultyDuckling } from '$shared/types/ducklings';

import babyDuckService from '$/services/api/baby-duck';

const useFaultyBabyDuck = (): UseQueryResult<FaultyDuckling[], unknown> =>
    useQuery({
        queryKey: ['faulty-ducklings', 'entity'],
        queryFn: async () => babyDuckService.fetchFaultyBabyDucks(),
        staleTime: ONE_SECOND,
    });

export default useFaultyBabyDuck;
