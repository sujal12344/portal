export function normalizeFunc(input: string): string {
    const parts = input.split('-');
    if (parts.length !== 3 || parts[0] !== 'MTNT') {
        throw new Error(`Input must start with MTNT- and contain two dashes ${input}`);
    }

    const middle = parts[1];
    const lastPart = parts[2];

    // Step 1: Take exactly 8 positions: 1,3,5,7,9,11,13,15 (0-based)
    const selectedIndices = [1, 3, 5, 7, 9, 11, 13, 15];
    const selectedChars: string[] = [];
    for (const idx of selectedIndices) {
        if (idx < middle.length) selectedChars.push(middle[idx]);
    }

    // Step 2: Count occurrences only among these 8 selected characters
    const freqMap: Record<string, number> = {};
    for (const char of selectedChars) {
        freqMap[char] = (freqMap[char] || 0) + 1;
    }

    // Step 3: Remove duplicates, sort alphabetically, and prepend counts
    const uniqueChars = Array.from(new Set(selectedChars)).sort();
    const result = uniqueChars.map((c) => `${freqMap[c]}${c}`).join('');

    // Step 4: Append last character of the last part
    return `${result}-${lastPart.slice(-1)}`;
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
