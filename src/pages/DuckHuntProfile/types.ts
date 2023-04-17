export enum SkillType {
    Magnetism = 'magnetism',
    Hatching = 'hatching',
    Stealing = 'stealing',
}

export interface Skill {
    type: SkillType;
    bonus: string;
    picked?: boolean;
    id: string;
}

export interface SkillNode {
    skill: Skill;
    directions: Array<'down' | 'right'>;
    state: 'disabled' | 'enabled' | 'picked';
}
