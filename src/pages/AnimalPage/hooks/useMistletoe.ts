import accountBoosterService from '$/services/api/account-boosters';
import { useQuery, UseQueryResult } from '@tanstack/react-query';

const useMistletoe = (userAddress: string): UseQueryResult<boolean> => {
    return useQuery({
        queryKey: ['mistletoe'],
        queryFn: async () => await accountBoosterService.isUserStakedItem(userAddress, 'ART-XMISTL'),
    });
};

export default useMistletoe;
