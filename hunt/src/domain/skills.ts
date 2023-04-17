import type { IHuntSkill, SkillId } from '../config/types';

export function getEnabledSkills(skills: IHuntSkill[], defaultEnabled: SkillId[] = []): SkillId[] {
    const enabledSkills = new Set<SkillId>(defaultEnabled);

    const skillIds = skills.reduce((skillIds, skill) => {
        skill.refs.forEach((id) => skillIds.add(id));
        return skillIds;
    }, enabledSkills);

    return [...skillIds];
}
