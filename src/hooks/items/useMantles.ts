import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import warsService from '$/services/api/mantle';
import { authAddressSelector } from '$/store/selectors';
import { IMantleDetails } from '$shared/types/games';

export const mantlesQueryKey = (address: addressId): string[] => ['mantles', address];

const useMantles = (): UseQueryResult<IMantleDetails[]> => {
    const address = useSelector(authAddressSelector);

    return useQuery(mantlesQueryKey(address), async () => warsService.fetchFreeMantlesV2(address, true), {
        staleTime: Infinity,
    });
};

export default useMantles;
