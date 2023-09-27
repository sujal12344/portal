import type { IUser } from '../config/types';
import { MAX_LEVEL } from '../constants';

function getLevelExperience(level: number) {
    return (level + 1) * 10 + level ** 2;
}

function getTotalExperience(level: number) {
    if (level === 0) {
        return 0;
    }

    let exp = 0;

    for (let i = 0; i < level; i++) {
        exp = exp + getLevelExperience(i);
    }

    return exp;
}

export function generateLevels(maxLevel: number = MAX_LEVEL) {
    return Array(maxLevel)
        .fill(null)
        .map((_, i) => ({ level: i, levelExperience: getLevelExperience(i), totalExperience: getTotalExperience(i) }));
}

export function getLevelFromExperience(experience: number) {
    let level: number = 0;

    while (level < MAX_LEVEL) {
        experience -= getLevelExperience(level);

        if (experience >= 0) {
            level++;
        } else {
            break;
        }
    }

    return level;
}

export function getActualLevel(level: number, experience: number) {
    return Math.min(getLevelFromExperience(experience), level);
}

export function getUpgradePoints(user: IUser | null, experience: number): number {
    const actualLevel = getActualLevel(user?.level ?? 0, experience);
    const numberOfSkills = user?.activatedSkills.length ?? 0;

    return actualLevel > numberOfSkills ? actualLevel - numberOfSkills : 0;
}
