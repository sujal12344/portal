import accountBoosterService from '$/services/api/account-boosters';
import { useQuery, UseQueryResult } from 'react-query';

const useMistletoe = (userAddress: string): UseQueryResult<boolean> => {
    return useQuery(['mistletoe'], async () => await accountBoosterService.isUserStakedItem(userAddress, 'ART-XMISTL'));
};

export default useMistletoe;
