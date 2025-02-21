import { calculateFpWithBasePower, uniqueGenesFromMutants } from './calculateFarmPower';

describe('uniqueGenesFromMutants', () => {
    it('should return the correct number of unique genes', () => {
        const turtleGene = ['gene1', 'gene2', 'gene3'];
        const duckGene = ['gene2', 'gene3', 'gene4'];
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
        const turtleGene = ['gene1', 'gene2', 'gene2', 'gene3'];
        const duckGene = ['gene2', 'gene3', 'gene4', 'gene4'];
        const uniqueGenes = uniqueGenesFromMutants(turtleGene, duckGene);
        expect(uniqueGenes).toBe(4);
    });
});
it('should calculate farm power with base power, rarity, and worded items boost', () => {
    const basePower = 100;
    const rarity = 5;
    const wordedItemsBoost = 200;
    const expectedFp = 6;

    const calculatedFp = calculateFpWithBasePower(basePower, rarity, wordedItemsBoost);

    expect(calculatedFp).toBe(expectedFp);
});
it('should calculate farm power with base power, rarity, and no items boost', () => {
    const basePower = 100;
    const rarity = 50;
    const wordedItemsBoost = 0;
    const expectedFp = 50;

    const calculatedFp = calculateFpWithBasePower(basePower, rarity, wordedItemsBoost);

    expect(calculatedFp).toBe(expectedFp);
});
