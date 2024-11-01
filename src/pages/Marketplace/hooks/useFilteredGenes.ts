import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import {
    ICachedMarketplaceAnimalV2,
    ICachedMarketplaceDuckV2,
    ICachedMarketplaceTurtleV2,
} from '$shared/types/marketplaces';
import { ANIMAL_GENERATION_NAMES } from '$shared/constants';

import filtersAtom from '../state/filters';

type TFilteredOffers = ICachedMarketplaceAnimalV2 | ICachedMarketplaceDuckV2 | ICachedMarketplaceTurtleV2;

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
        function selectWhichGenotypIsMutant(name) {
            const typeAnimal = name.split('-')[0];
            const genoType = name.split('-')[1];
            if (typeAnimal === 'MTNT') {
                return removeClassFromAnimalGene(genoType);
            }
            return genoType;
        }
        function filterGenotypes(items: TFilteredOffers[] | undefined): TFilteredOffers[] | undefined {
            const allowedUniqueGenes = new Set(filters.uniqueGenes.map((item) => parseInt(item, 10)));
            const filteredGenotypes: TFilteredOffers[] = [];
            items?.forEach((item) => {
                const genotypeString = selectWhichGenotypIsMutant(item.name);
                const generation = item.name.split('-')[2][0];
                const generationName = ANIMAL_GENERATION_NAMES[generation].name;
                if (generationName?.toLowerCase() === 'jackpot' && allowedUniqueGenes.has(8)) {
                    filteredGenotypes.push(item);
                }
                const uniqueGenesCount = countUniqueGenes(genotypeString);
                if (allowedUniqueGenes.has(uniqueGenesCount) && generationName?.toLowerCase() !== 'jackpot') {
                    filteredGenotypes.push(item);
                }
            });
            return filteredGenotypes;
        }

        return filterGenotypes(items);
    }, [filters.uniqueGenes, items]);

    return useMemo(() => filteredGenotypes, [filteredGenotypes]);
};

export default useFilteredGenes;
