import { useSelector } from 'react-redux';
import { useQuery, UseQueryResult } from 'react-query';

import metaraceService from '$/services/api/metarace';
import { authAddressSelector } from '$/store/selectors';

export const useSuits = (): UseQueryResult<number> => {
    const address = useSelector(authAddressSelector);
    return useQuery(['suits', address], () => metaraceService.fetchAvailableItemsNumber(address), {
        staleTime: Infinity,
    });
};

export default useSuits;
