import { useMemo } from 'react';

import type { IMutantParamsFromGenotype } from '$shared/types';
import { IMutantDetailsV2 } from '$shared/types/mutants';

import mutantsService from '$/services/api/mutants';

const useMutantParams = (
    details: IMutantDetailsV2 | undefined | null,
    options: { cacheTs?: number } = {},
): IMutantParamsFromGenotype | undefined => {
    const description = details?.name;
    const assetId = details?.assetId;
    const { cacheTs } = options;

    return useMemo(() => {
        if (assetId && description) {
            return mutantsService.getAnimalParametersFromGenotype(description, {
                assetId,
                cacheTs,
            });
        }
    }, [assetId, cacheTs, description]);
};

export default useMutantParams;
