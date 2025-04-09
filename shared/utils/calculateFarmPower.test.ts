import { calculateFpWithBasePower, uniqueGenesFromMutants } from './calculateFarmPower';

describe('uniqueGenesFromMutants', () => {
    it('should return the correct number of unique genes', () => {
        const turtleGene = ['A', 'B', 'C'];
        const duckGene = ['B', 'C', 'D'];
        const uniqueGenes = uniqueGenesFromMutants(turtleGene, duckGene);
        expect(uniqueGenes).toBe(4);
    });

    it('should handle empty arrays', () => {
        const turtleGene: string[] = [];
        const duckGene: string[] = [];
        const uniqueGenes = uniqueGenesFromMutants(turtleGene, duckGene);
        expect(uniqueGenes).toBe(0);
    });

    it('should handle arrays with duplicate genes', () => {
        const turtleGene = ['A', 'B', 'C', 'D'];
        const duckGene = ['B', 'C', 'D', 'D'];
        const uniqueGenes = uniqueGenesFromMutants(turtleGene, duckGene);
        expect(uniqueGenes).toBe(4);
    });
});
it('should calculate farm power with base power, rarity, and worded items boost', () => {
    const basePower = 100;
    const rarity = 5;
    const wordedItemsBoost = 200;
    const expectedFp = 10;
    const expectedSpecialFpBonus = 800;
    const calculatedFp = calculateFpWithBasePower(basePower, rarity, wordedItemsBoost, expectedSpecialFpBonus);

    expect(calculatedFp).toBe(expectedFp);
});
it('should calculate farm power with base power, rarity, and no items boost', () => {
    const basePower = 100;
    const rarity = 50;
    const wordedItemsBoost = 0;
    const expectedFp = 50;
    const expectedSpecialFpBonus = 0;

    const calculatedFp = calculateFpWithBasePower(basePower, rarity, wordedItemsBoost, expectedSpecialFpBonus);

    expect(calculatedFp).toBe(expectedFp);
});
