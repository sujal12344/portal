import { API_URL } from '$/constants';
import helperService from '$/services/api/helper';
import { ONE_HOUR } from '$shared/constants';
import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { UserHasAnimal } from '../utils/types';

const userHasAnimalsQueryKey = (userAddress: string) => ['user-has-animals', userAddress];

const useUserHasAnimals = (userAddress: string): UseQueryResult<UserHasAnimal> =>
    useQuery({
        queryKey: userHasAnimalsQueryKey(userAddress),
        queryFn: async () => await helperService.http.get(`${API_URL}/v2/addresses/${userAddress}/has-animals`),
        staleTime: ONE_HOUR,
        select: (data) => data.data.data,
    });

export default useUserHasAnimals;
