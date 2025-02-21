import { calculateRarity } from './ducks';

describe('calculateRarity', () => {
    it('should return 100 when amountOfDuck is 1', () => {
        const amountOfDuck = 1;
        const rarity = calculateRarity(amountOfDuck);
        expect(rarity).toBe(100);
    });

    it('should calculate rarity correctly when amountOfDuck is greater than 0', () => {
        const amountOfDuck = 2;
        const rarity = calculateRarity(amountOfDuck);
        expect(rarity).toBe(70);
    });
});
