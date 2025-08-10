import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import duckHuntService from '$/services/api/duck-hunt';
import { authAddressSelector } from '$/store/selectors';

const useGlasses = () => {
    const address = useSelector(authAddressSelector);
    return useQuery({
        queryKey: ['glasses', address],
        queryFn: async () => duckHuntService.fetchAvailableItemsNumber(address),
        staleTime: Infinity,
    });
};

export default useGlasses;
