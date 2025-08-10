import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import warsService from '$/services/api/mantle';
import { authAddressSelector } from '$/store/selectors';

export const mantlesQueryKey = (address: addressId): string[] => ['mantles', address];

const useMantles = () => {
    const address = useSelector(authAddressSelector);

    return useQuery({
        queryKey: mantlesQueryKey(address),
        queryFn: async () => warsService.fetchFreeMantlesV2(address, true),
        staleTime: Infinity,
    });
};

export default useMantles;
