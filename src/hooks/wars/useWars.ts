import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';

import { WarsState } from '$shared/types';

import GameApiService from '$/services/Wars/GameApiService';
import { authAddressSelector } from '$/store/selectors';

const useWars = (): UseQueryResult<WarsState> => {
    const authAddress = useSelector(authAddressSelector);
    return useQuery(['wars', authAddress], () => GameApiService.fetchAvailableGame(authAddress));
};

export default useWars;
