import duckHuntService from '$/services/api/duck-hunt';
import { TUserLocation } from '$shared/types/hunt';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

const useUserLastLocation = (userAddress: string): UseQueryResult<TUserLocation, Error> =>
    useQuery<TUserLocation, Error>({
        queryKey: ['hunt-user-last-location', userAddress],
        queryFn: async () => duckHuntService.fetchUserLastLocation(userAddress),
        refetchInterval: 10000,
    });

export default useUserLastLocation;
