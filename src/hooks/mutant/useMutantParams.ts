import { useMemo } from 'react';

import type { IMutantDetails, IMutantParamsFromGenotype } from '$shared/types';

import mutantsService from '$/services/api/mutants';

const useMutantParams = (
    details: IMutantDetails | undefined | null,
    options: { cacheTs?: number } = {},
): IMutantParamsFromGenotype | undefined => {
    const description = details?.assetDetails?.description;
    const assetId = details?.assetDetails?.assetId;
    const { cacheTs } = options;

    return useMemo(() => {
        if (assetId && description) {
            return mutantsService.getMutantParametersFromGenotype(description, {
                assetId,
                cacheTs,
            });
        }
    }, [assetId, cacheTs, description]);
};

export default useMutantParams;
