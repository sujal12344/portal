import mantleService from '$/services/MantleService';

export const getMantleUpgradePrice = (level: number, newLevel: number): number =>
    Math.ceil((mantleService.calculatePriceForLevel(newLevel) - mantleService.calculatePriceForLevel(level)) * 100) /
    100;
