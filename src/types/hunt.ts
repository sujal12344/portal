import { HuntTheme } from './themes';

export interface HuntUserSettings {
    showMyDucks: boolean;
    theme?: HuntTheme;
}

export enum LeaderboardEnum {
    ALL_LEVELS = 'all_levels',
    YOUR_LEVEL = 'your_level',
}

export interface LeaderboardRow {
    index: number;
    address: string;
    level: number;
    eggs: number;
    isHighlight?: boolean;
    isCurrentUser?: boolean;
}

export interface LeaderboardRes {
    users: Array<{
        address: string;
        eggs: number;
        level: number;
    }>;
}

export enum SkillType {
    Magnetism = 'magnetism',
    Hatching = 'hatching',
    Stealing = 'stealing',
}

export type SkillId = string;

export interface SkillItem {
    id: SkillId;
    skill: SkillType;
    position: [number, number];
    bonus: number;
    refs: SkillId[];
    enabled?: boolean;
}

export interface Level {
    level: number;
    levelExperience: number;
    totalExperience: number;
}

export interface Config {
    skillTree: SkillItem[];
    levels: Level[];
}

export interface Skill {
    type: SkillType;
    bonus: number;
    picked?: boolean;
    id: SkillId;
}

export interface SkillNode {
    skill: Skill;
    directions: Array<'down' | 'right'>;
    state: 'disabled' | 'enabled' | 'picked';
}

export type ActivatedSkill = Omit<SkillItem, 'position'>;

export type SkillStats = {
    [SkillType.Magnetism]: number;
    [SkillType.Hatching]: number;
    [SkillType.Stealing]: number;
};

export interface ActivatedSkills {
    skills: ActivatedSkill[];
    upgradePoints: number;
    stats: SkillStats;
    resetTimes: number;
}

interface SocialNetwork {
    type: string;
    userId: string;
    userName: string;
}

export interface UserInfo {
    address: string;
    level: number;
    paidLevel: number;
    experience: number;
    socials: SocialNetwork[];
    quantityOfEggs?: number;
}

export interface LivenessCheck {
    status: string;
    gesture: string;
    emoji: string;
}

export enum BoosterType {
    Snowball = 'ART-SNOWBALL',
    Gingerbread = 'ART-GNGR_BREAD',
}

export interface HuntBooster {
    name: BoosterType;
    assetId: string;
}
