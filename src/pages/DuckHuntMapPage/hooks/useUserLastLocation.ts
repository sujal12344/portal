import duckHuntService from '$/services/api/duck-hunt';
import { TUserLocation } from '$shared/types/hunt';
import { useQuery, UseQueryResult } from 'react-query';

const useUserLastLocation = (userAddress: string): UseQueryResult<TUserLocation> =>
    useQuery(['hunt-user-last-location', userAddress], async () => duckHuntService.fetchUserLastLocation(userAddress), {
        refetchInterval: 10000,
    });

export default useUserLastLocation;
