import { PossibleDuck, PossibleTurtle, WithRarityParams } from '$shared/types';
import { PossibleAnimal } from '$shared/types/animals';
import { PossibleMutant } from '$shared/types/mutants';
import { WithFarmPowerParams } from '$shared/types/turtles';

import useChanceToGetDuck from './duck/useChanceToGetDuck';
import useChanceToGetTurtle from './duck/useChanceToGetTurtle';
import useChanceToGetMutant from './mutant/useChanceToGetMutant';

/* eslint-disable react-hooks/rules-of-hooks */
const useGetUniqueGenes = (firstGenotype: string, secondGenotype: string): Record<string, number> => {
    let genotypes: Array<
        (PossibleDuck & WithRarityParams) | (PossibleTurtle & WithFarmPowerParams) | PossibleMutant | PossibleAnimal
    >;

    if (firstGenotype.includes('DUCK') && secondGenotype.includes('TURTLE')) {
        const { data: possibleMutants = [] } = useChanceToGetMutant(firstGenotype, secondGenotype);
        genotypes = possibleMutants;
    }
    if (firstGenotype.includes('DUCK')) {
        const { data: possibleDucks = [] } = useChanceToGetDuck(firstGenotype, secondGenotype);
        genotypes = possibleDucks;
    } else {
        const { data: possibleTurtle = [] } = useChanceToGetTurtle(firstGenotype, secondGenotype);
        genotypes = possibleTurtle;
    }

    const genotypeArr = genotypes.map((gene) => ({
        genotype: gene.genotype.replace(/\d/g, '').replace(/–.*$/, ''),
        probability: gene.probability,
    }));

    const uniqueGenotypeProbabilities = genotypeArr.reduce((a, b) => {
        const acc = { ...a };
        acc[b.genotype.length] = (acc[b.genotype.length] || 0) + b.probability;
        acc[b.genotype.length] = parseFloat(acc[b.genotype.length].toFixed(2));
        return acc;
    }, {});
    return uniqueGenotypeProbabilities;
};
export default useGetUniqueGenes;
