import { useQuery } from 'react-query';

import type { HuntBooster } from '$/types';
import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';

export const huntBoostersQueryKey = (address: string): string[] => ['hunt-boosters', address];

type TUserBoosters = { [key in HuntBooster['name']]: number };

export const useHuntBoosters = (): {
    totalCount: number;
    boosters: TUserBoosters;
    boostersArray: HuntBooster[];
} => {
    const { userAddress } = useAuth();

    const { data = [] } = useQuery(
        huntBoostersQueryKey(userAddress),
        async () => duckHuntService.fetchHuntBoosters(userAddress),
        {
            staleTime: 1000,
            refetchOnMount: false,
        },
    );

    return {
        totalCount: data?.length ?? 0,
        boosters:
            data?.reduce((countByType, item) => {
                // eslint-disable-next-line no-param-reassign
                countByType[item.name] = (countByType[item.name] || 0) + 1;
                return countByType;
            }, {} as TUserBoosters) ?? {},
        boostersArray: data ?? [],
    };
};

export default useHuntBoosters;
