import { useQuery, UseQueryResult } from 'react-query';

import { FaultyDuckling } from '$shared/types/ducklings';
import { ONE_SECOND } from '$shared/constants';

import babyDuckService from '$/services/api/baby-duck';

const useFaultyBabyDuck = (): UseQueryResult<FaultyDuckling[], unknown> => {
    return useQuery(['faulty-ducklings', 'entity'], () => babyDuckService.fetchFaultyBabyDucks(), {
        staleTime: ONE_SECOND,
    });
};

export default useFaultyBabyDuck;
