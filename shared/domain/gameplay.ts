import { BASE_POWER } from '../constants';

export const calculateDamage = (factor: number, rarity: number): number =>
    (BASE_POWER + Math.round((rarity / 100) * 4)) * (1 + factor * 0.5);

export const calculateHeal = (factor: number, rarity: number, hasAchievements: number): number =>
    4 * (factor || 0) + Math.round(((100 - rarity) / 100) * 3 + 1) * hasAchievements;

export const calculateDefencePointsCount = (
    pointsCount: number,
    rarity: number,
    achievementsCount: number,
    bonusShield: number,
) => {
    const bonus = bonusShield > 0 ? 1 : 0;
    const points = rarity < 37.5 && achievementsCount > 0 ? Math.max(pointsCount, 1) : pointsCount;
    const total = points + bonus;
    return total >= 3 ? 3 : total;
};

// export const calculateHeal = (factor:number, rarity: number): number => BASE_POWER * 0.5 * (factor || 0)

// export const calculateDefencePointsCount = (pointsCount: number, rarity: number, hasAchievements: number) => (rarity < 50 || hasAchievements > 0) ? Math.max(pointsCount, hasAchievements) : pointsCount
