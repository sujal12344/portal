import { useQuery, UseQueryResult } from 'react-query';

import useFeatureFlag from '$/hooks/features/useFeatureFlag';
import useAuth from '$/hooks/useAuth';
import userService from '$/services/api/user';
import type { ActivatedSkills } from '$/types/hunt';
import { SkillType } from '$/types/hunt';

const initialData: ActivatedSkills = {
    skills: [],
    upgradePoints: 0,
    resetTimes: 0,
    stats: {
        [SkillType.Hatching]: 0,
        [SkillType.Magnetism]: 0,
        [SkillType.Stealing]: 0.3,
    },
};

export const activatedSkillsQueryKey = (address: string): string[] => ['activated-skills', address];

export default function useUserSkills(): UseQueryResult<ActivatedSkills> {
    const { isAuth, userAddress } = useAuth();
    const isSkillTreeEnabled = useFeatureFlag('SKILL_TREE_ENABLED');

    return useQuery(activatedSkillsQueryKey(userAddress), async () => userService.getActivatedSkills(userAddress), {
        enabled: isAuth && isSkillTreeEnabled,
        refetchOnMount: false,
        placeholderData: initialData,
        staleTime: Infinity,
    });
}
