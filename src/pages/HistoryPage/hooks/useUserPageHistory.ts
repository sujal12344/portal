import userPageService from '$/services/api/user-page';
import { useQuery } from '@tanstack/react-query';

export const userPageHistoryQueryKey = (address: string) => ['user-page-history', address] as const;

const useUserPageHistory = (address: string) =>
    useQuery({
        queryKey: userPageHistoryQueryKey(address),
        queryFn: async () => userPageService.getUserPageHistory(address),
        enabled: !!address,
        staleTime: Infinity,
    });

export default useUserPageHistory;
