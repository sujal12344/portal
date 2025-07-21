import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import babyDuckService from '$/services/api/baby-duck';

const useFaultyBabyDuck = () =>
    useQuery({
        queryKey: ['faulty-ducklings', 'entity'],
        queryFn: async () => babyDuckService.fetchFaultyBabyDucks(),
        staleTime: ONE_SECOND,
    });

export default useFaultyBabyDuck;
