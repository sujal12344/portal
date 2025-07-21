import { useQuery } from '@tanstack/react-query';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useAuth from '$/hooks/useAuth';
import userService from '$/services/api/user';

export default function useUserInfo() {
    const { isAuth, userAddress } = useAuth();
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    return useQuery({
        queryKey: ['hunt-user-info'],
        queryFn: async () => userService.getUserInfo(userAddress),
        enabled: isAuth && isSkillTreeEnabled,
        placeholderData: userService.getDefaultUserInfo(userAddress),
        staleTime: Infinity,
    });
}
