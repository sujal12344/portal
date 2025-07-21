import { useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import mutantsService from '$/services/api/mutants';
import { isAssetId } from '$/utils/assets';

export const mutantDetailsV2QueryKey = (nftId: string): string[] => ['mutant-details-v2', nftId];

const useMutantDetailsV2 = (nftId: string) =>
    useQuery({
        queryKey: mutantDetailsV2QueryKey(nftId),
        queryFn: async () => {
            const mutant = await mutantsService.getOneAnimalDetailsV2(nftId, true);
            return mutant;
        },
        enabled: isAssetId(nftId),
        staleTime: 20 * ONE_SECOND,
    });

export default useMutantDetailsV2;
