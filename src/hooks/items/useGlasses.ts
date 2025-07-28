import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import duckHuntService from '$/services/api/duck-hunt';
import { authAddressSelector } from '$/store/selectors';

const useGlasses = (): UseQueryResult<number> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['glasses', address], async () => duckHuntService.fetchAvailableItemsNumber(address), {
        staleTime: Infinity,
    });
};

export default useGlasses;
