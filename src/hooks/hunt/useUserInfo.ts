import { useQuery, UseQueryResult } from 'react-query';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useAuth from '$/hooks/useAuth';
import userService from '$/services/api/user';
import type { UserInfo } from '$/types/hunt';

export default function useUserInfo(): UseQueryResult<UserInfo> {
    const { isAuth, userAddress } = useAuth();
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    return useQuery('hunt-user-info', async () => userService.getUserInfo(userAddress), {
        enabled: isAuth && isSkillTreeEnabled,
        placeholderData: userService.getDefaultUserInfo(userAddress),
        staleTime: Infinity,
    });
}
