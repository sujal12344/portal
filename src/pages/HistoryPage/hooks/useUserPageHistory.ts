import userPageService, { IUserPageHistory } from '$/services/api/user-page';
import { useQuery, UseQueryResult } from 'react-query';

const useUserPageHistory = (address: string): UseQueryResult<IUserPageHistory[]> =>
    useQuery(['user-page-history'], async () => userPageService.getUserPageHistory(address));

export default useUserPageHistory;
