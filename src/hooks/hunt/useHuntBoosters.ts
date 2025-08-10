import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import type { HuntBooster } from '$/types';

export const huntBoostersQueryKey = (address: string): string[] => ['hunt-boosters', address];

type TUserBoosters = { [key in HuntBooster['name']]: number };

const useHuntBoosters = (): {
    totalCount: number;
    boosters: TUserBoosters;
    boostersArray: HuntBooster[];
} => {
    const { userAddress } = useAuth();

    const { data = [] } = useQuery({
        queryKey: huntBoostersQueryKey(userAddress),
        queryFn: async () => duckHuntService.fetchHuntBoosters(userAddress),
        staleTime: 1000,
        refetchOnMount: false,
    });

    return {
        totalCount: data?.length ?? 0,
        boosters:
            data?.reduce((countByType, item) => {
                countByType[item.name] = (countByType[item.name] || 0) + 1;
                return countByType;
            }, {} as TUserBoosters) ?? {},
        boostersArray: data ?? [],
    };
};

export default useHuntBoosters;
