import { useQuery } from '@tanstack/react-query';

import duckHuntService from '$/services/api/duck-hunt';

const useFetchDuckUnlockTime = (duckId: string, address: string): integer | undefined => {
    const { data } = useQuery({
        queryKey: ['unlock-time', address],
        queryFn: async () => duckHuntService.fetchDuckUnlockTime(duckId),
        staleTime: Infinity,
    });

    return data?.value;
};

export default useFetchDuckUnlockTime;
