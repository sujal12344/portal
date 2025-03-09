import { useQuery, UseQueryResult } from 'react-query';
import { useSelector } from 'react-redux';

import { ONE_MINUTE } from '$shared/constants';
import { AssetDetails, WithHuntParams } from '$shared/types';

import duckHuntService from '$/services/api/duck-hunt';
import { authAddressSelector } from '$/store/selectors';

export const userDucksOnHuntQueryKey = (authAddress: addressId): string[] => ['duck-hunt-my-ducks', authAddress];

const useUserDucksOnHunt = (): UseQueryResult<Array<AssetDetails & WithHuntParams>> => {
    const address = useSelector(authAddressSelector);

    return useQuery(userDucksOnHuntQueryKey(address), async () => duckHuntService.fetchDucksOnAddress(address), {
        staleTime: ONE_MINUTE,
    });
};

export default useUserDucksOnHunt;
