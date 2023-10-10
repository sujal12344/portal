import { SkillType } from '$/types/hunt';

import useUserSkills from './useUserSkills';

export const BASE_STEALING_CHANCE = 30;

export function useUserStealingChance(): number {
    const { data: skills } = useUserSkills();

    const bonus =
        skills?.skills
            ?.filter((item) => item.skill === SkillType.Stealing)
            ?.reduce((acc, item) => acc + item.bonus, 0) ?? 0;

    return BASE_STEALING_CHANCE + bonus * 100;
}

export default useUserStealingChance;
