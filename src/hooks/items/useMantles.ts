import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import warsService from '$/services/api/wars';
import { authAddressSelector } from '$/store/selectors';

type TMantle = {
    artefactId: string;
    type: 'mantle';
    status: string;
    level: number;
    invested: number;
};

export const mantlesQueryKey = (address: addressId): string[] => ['mantles', address];

const useMantles = (): UseQueryResult<TMantle[]> => {
    const address = useSelector(authAddressSelector);

    return useQuery(mantlesQueryKey(address), async () => warsService.getFreeMantles(address), { staleTime: Infinity });
};

export default useMantles;
