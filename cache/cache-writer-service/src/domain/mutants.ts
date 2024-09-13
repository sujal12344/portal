export function getGenesMutantTemplate(name: string): string {
    const genotype = name.split('-')[1];
    const duckGenes: string[] = [];
    const turtleGenes: string[] = [];
    for (let i = 0; i < 15; i++) {
        if (i % 2 === 0) {
            if (genotype[i] === 'D') {
                duckGenes.push(genotype[i + 1]);
            }
            if (genotype[i] === 'T') {
                turtleGenes.push(genotype[i + 1]);
            }
        }
    }
    const genotypePatternMutant = `T:${joinChar(getCountChar(turtleGenes))}_D:${joinChar(getCountChar(duckGenes))}`;
    return genotypePatternMutant;
}

export function getCountChar(genes: string[]): { [char: string]: number } {
    const count: { [char: string]: number } = {};
    for (const gene of genes) {
        for (const char of gene) {
            if (count[char]) {
                count[char]++;
            } else {
                count[char] = 1;
            }
        }
    }

    const charRepeated: { [char: string]: number } = {};
    for (const char in count) {
        charRepeated[char] = count[char];
    }
    return charRepeated;
}

export const joinChar = (objGenes: { [char: string]: number }): string => {
    let result = '';
    for (const char in objGenes) {
        result += `${objGenes[char]}${char}`;
    }
    return result;
};
