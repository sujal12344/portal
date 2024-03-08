import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { IPets } from '$shared/types/ducks';

import { authAddressSelector } from '$/store/selectors';
import ducksService from '$/services/api/ducks';

export const lockedDucksQueryKey = (authAddress: addressId): string[] => ['pets-bonusses', authAddress];

const useGetPets = (): UseQueryResult<IPets> => {
    const address = useSelector(authAddressSelector);

    return useQuery(lockedDucksQueryKey(address), () => ducksService.fetchPetsBonusses(address));
};

export default useGetPets;
