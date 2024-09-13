import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { ICachedMarketplaceDuck } from '$shared/types';

import filtersAtom from '../state/filters';
import { IWithDuckParams, WithUsdAuctionData } from '../types';

type TFilteredOffers = ICachedMarketplaceDuck & WithUsdAuctionData & IWithDuckParams;

function removeClassFromAnimalGene(str: string): string {
    const result: string[] = [];
    for (let i = 0; i < str.length; i++) {
        if (i % 2 !== 0) {
            result.push(str[i]);
        }
    }
    return result.join('');
}

const useFilteredGenes = (items: TFilteredOffers[] | undefined): TFilteredOffers[] | undefined => {
    const [filters] = useRecoilState(filtersAtom);
    function countUniqueGenes(genotype) {
        return new Set(genotype).size;
    }

    const filteredGenotypes = useMemo(() => {
        if (filters.uniqueGenes.includes('0')) return items;
        function selectWhichGenotypIsMutant(item) {
            const typeAnimal = item.name.split('-')[0];
            const genoType = item.parameters.genoType;
            if (typeAnimal === 'MTNT') {
                return removeClassFromAnimalGene(genoType);
            }
            return genoType;
        }
        function filterGenotypes(genotypes) {
            const allowedUniqueGenes = new Set(filters.uniqueGenes.map((item) => parseInt(item, 10)));
            const filteredGenotypes: TFilteredOffers[] = [];
            genotypes.forEach((genotype) => {
                const genotypeString = selectWhichGenotypIsMutant(genotype);
                const generationName = genotype.parameters.generationName as string;
                if (generationName?.toLowerCase() === 'jackpot' && allowedUniqueGenes.has(8)) {
                    filteredGenotypes.push(genotype);
                }
                const uniqueGenesCount = countUniqueGenes(genotypeString);
                if (allowedUniqueGenes.has(uniqueGenesCount) && generationName?.toLowerCase() !== 'jackpot') {
                    filteredGenotypes.push(genotype);
                }
            });
            return filteredGenotypes;
        }

        return filterGenotypes(items);
    }, [filters.uniqueGenes, items]);

    return useMemo(() => filteredGenotypes, [filteredGenotypes]);
};

export default useFilteredGenes;
