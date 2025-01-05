import mantleService from '$/services/MantleService';

// eslint-disable-next-line import/prefer-default-export
export const getMantleUpgradePrice = (level: number, newLevel: number): number =>
    Math.ceil((mantleService.calculatePriceForLevel(newLevel) - mantleService.calculatePriceForLevel(level)) * 100) /
    100;
