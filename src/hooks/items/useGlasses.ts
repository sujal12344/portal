import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';

import duckHuntService from '$/services/api/duck-hunt';
import { authAddressSelector } from '$/store/selectors';

export const useGlasses = (): UseQueryResult<number> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['glasses', address], () => duckHuntService.fetchAvailableItemsNumber(address), {
        staleTime: Infinity,
    });
};

export default useGlasses;
