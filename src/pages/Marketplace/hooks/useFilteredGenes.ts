import { useMemo } from 'react';
import { useRecoilState } from 'recoil';

import { ICachedMarketplaceDuck } from '$shared/types';

import filtersAtom from '../state/filters';
import { IWithDuckParams, WithUsdAuctionData } from '../types';

type TFilteredOffers = ICachedMarketplaceDuck & WithUsdAuctionData & IWithDuckParams;

const useFilteredGenes = (items: TFilteredOffers[] | undefined): TFilteredOffers[] | undefined => {
    const [filters] = useRecoilState(filtersAtom);

    function countUniqueGenes(genotype) {
        return new Set(genotype).size;
    }

    const filteredGenotypes = useMemo(() => {
        if (filters.uniqueGenes.includes('0')) return items;

        function filterGenotypes(genotypes) {
            const allowedUniqueGenes = new Set(filters.uniqueGenes.map((item) => parseInt(item, 10)));
            const filteredGenotypes: TFilteredOffers[] = [];
            genotypes.forEach((genotype) => {
                const genotypeString = genotype.parameters.genoType;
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
