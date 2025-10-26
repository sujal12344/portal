import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import mutantsService from '$/services/api/mutants';
import { IMutantDetailsLocked } from '$shared/types/mutants';
import { isAssetId } from '$/utils/assets';

export const mutantDetailsV2QueryKey = (nftId: string) => ['mutant-details-v2', nftId] as const;

const useMutantDetailsV2 = (nftId: string) =>
    useQuery({
        queryKey: mutantDetailsV2QueryKey(nftId),
        queryFn: async (): Promise<IMutantDetailsLocked> => {
            return mutantsService.getOneAnimalDetailsV2(nftId, true);
        },
        enabled: isAssetId(nftId),
        staleTime: 20 * ONE_SECOND,
    });

export default useMutantDetailsV2;
