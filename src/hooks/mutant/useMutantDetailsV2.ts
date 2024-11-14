import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import { IMutantDetailsLocked } from '$shared/types/mutants';

import mutantsService from '$/services/api/mutants';
import { isAssetId } from '$/utils/assets';

export const mutantDetailsV2QueryKey = (nftId: string): string[] => ['mutant-details-v2', nftId];

const useMutantDetailsV2 = (nftId: string): UseQueryResult<IMutantDetailsLocked> =>
    useQuery(
        mutantDetailsV2QueryKey(nftId),
        async () => {
            const mutant = await mutantsService.getOneMutantDetailsV2(nftId, true);
            return mutant;
        },
        {
            enabled: isAssetId(nftId),
            staleTime: 20 * ONE_SECOND,
        },
    );

export default useMutantDetailsV2;
