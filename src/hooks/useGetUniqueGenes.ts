import useChanceToGetAnimal from './animals/useChanceToGetAnimal';

const useGetUniqueGenes = (firstGenotype: string, secondGenotype: string): Record<string, number> => {
    const { data: genotypes = [] } = useChanceToGetAnimal(firstGenotype, secondGenotype);
    const genotypeArr = genotypes.map((gene) => ({
        genotype: gene.genotype.replace(/\d/g, '').replace(/–.*$/, ''),
        probability: gene.probability,
    }));

    const uniqueGenotypeProbabilities = genotypeArr.reduce((a, b) => {
        const acc = { ...a };
        const key = b.genotype.includes(':')
            ? b.genotype // condition to check if genotype is from mutant
                  .replace(/[A-Z]:/g, '') // remove any letter followed by colon
                  .replace(/[_\-]/g, '') // remove underscores and hyphens
                  .replace(/[A-Z]$/, '') // remove last letter if present
            : b.genotype;
        acc[key.length] = (acc[key.length] || 0) + b.probability;
        acc[key.length] = parseFloat(acc[key.length].toFixed(2));
        return acc;
    }, {});
    return uniqueGenotypeProbabilities;
};
export default useGetUniqueGenes;
