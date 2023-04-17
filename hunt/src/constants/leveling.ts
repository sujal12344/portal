import { SkillType, SkillValues } from '../config/types';

export const MAX_LEVEL = 40;

export const DEFAULT_SKILL_VALUES: SkillValues = {
    [SkillType.Hatching]: 0,
    [SkillType.Matnetism]: 0,
    [SkillType.Stealing]: 0.3,
};
