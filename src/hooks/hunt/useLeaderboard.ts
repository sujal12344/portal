import { useEffect } from 'react';
import { useQuery, type UseQueryResult } from 'react-query';

import useUserInfo from '$/hooks/hunt/useUserInfo';
import useAuth from '$/hooks/useAuth';
import huntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { LeaderboardEnum, LeaderboardRow } from '$/types/hunt';

const leaderboardQueryKey = (authAddress: addressId, level?: number): [string, string, number | undefined] => [
    'duck-hunt-leaderboard',
    authAddress,
    level,
];

const useLeaderboard = (type: LeaderboardEnum): UseQueryResult<LeaderboardRow[]> => {
    const { isAuth, userAddress, needAuth } = useAuth();
    const { data: currentUser, isLoading } = useUserInfo();
    const level = type === LeaderboardEnum.YOUR_LEVEL ? currentUser?.paidLevel : undefined;

    useEffect(() => {
        needAuth();
    }, [needAuth]);

    return useQuery(
        leaderboardQueryKey(userAddress, level),
        async () => huntService.getLeaderboard(userAddress, level),
        {
            enabled: isAuth && !isLoading,
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
            placeholderData: [],
            staleTime: Infinity,
        },
    );
};

export default useLeaderboard;
