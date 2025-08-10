import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';

import useUserInfo from '$/hooks/hunt/useUserInfo';
import useAuth from '$/hooks/useAuth';
import huntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { LeaderboardEnum } from '$/types/hunt';

const leaderboardQueryKey = (authAddress: addressId, level?: number): [string, string, number | undefined] => [
    'duck-hunt-leaderboard',
    authAddress,
    level,
];

const useLeaderboard = (type: LeaderboardEnum) => {
    const { isAuth, userAddress, needAuth } = useAuth();
    const { data: currentUser, isLoading } = useUserInfo();
    const level = type === LeaderboardEnum.YOUR_LEVEL ? currentUser?.paidLevel : undefined;

    useEffect(() => {
        needAuth();
    }, [needAuth]);

    const queryResult = useQuery({
        queryKey: leaderboardQueryKey(userAddress, level),
        queryFn: async () => huntService.getLeaderboard(userAddress, level),
        enabled: isAuth && !isLoading,
        placeholderData: [],
        staleTime: Infinity,
    });

    // Handle errors manually
    useEffect(() => {
        if (queryResult.error) {
            showErrorMessage(null, queryResult.error.message, queryResult.error);
        }
    }, [queryResult.error]);

    return queryResult;
};

export default useLeaderboard;
