import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { IMutantDetails } from '$shared/types';

import mutantsService from '$/services/api/mutants';
import { isAssetId } from '$/utils/assets';

export const mutantDetailsQueryKey = (nftId: string): string[] => ['mutant-details', nftId];

const useMutantDetails = (nftId: string): UseQueryResult<IMutantDetails> =>
    useQuery(
        mutantDetailsQueryKey(nftId),
        async () => {
            const mutant = await mutantsService.getOneMutantDetails(nftId);
            return mutant;
        },
        {
            enabled: isAssetId(nftId),
            staleTime: 20 * ONE_SECOND,
        },
    );

export default useMutantDetails;
