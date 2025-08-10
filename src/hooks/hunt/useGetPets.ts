import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';

import ducksService from '$/services/api/ducks';
import { authAddressSelector } from '$/store/selectors';

const lockedDucksQueryKey = (authAddress: addressId): string[] => ['pets-bonusses', authAddress];

const useGetPets = () => {
    const address = useSelector(authAddressSelector);

    return useQuery({
        queryKey: lockedDucksQueryKey(address),
        queryFn: async () => ducksService.fetchPetsBonusses(address),
    });
};

export default useGetPets;
