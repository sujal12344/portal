import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { IPets } from '$shared/types/ducks';

import ducksService from '$/services/api/ducks';
import { authAddressSelector } from '$/store/selectors';

const lockedDucksQueryKey = (authAddress: addressId): string[] => ['pets-bonusses', authAddress];

const useGetPets = (): UseQueryResult<IPets> => {
    const address = useSelector(authAddressSelector);

    return useQuery(lockedDucksQueryKey(address), async () => ducksService.fetchPetsBonusses(address));
};

export default useGetPets;
