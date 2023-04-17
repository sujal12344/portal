import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { IDuckDetails } from '$shared/types';

import { authAddressSelector } from '$/store/selectors';
import ducksService from '$/services/api/ducks';

export const lockedDucksQueryKey = (authAddress: addressId): string[] => ['duck-hunt-locked-ducks', authAddress];

const useLockedDucks = (): UseQueryResult<IDuckDetails[]> => {
    const address = useSelector(authAddressSelector);

    return useQuery(lockedDucksQueryKey(address), () => ducksService.fetchDuckHuntLockedDucks(address));
};

export default useLockedDucks;
