import { useMutation, UseMutationResult } from 'react-query';

import type { ActivatedSkill } from '$/types/hunt';
import userService from '$/services/api/user';
import { showErrorMessage } from '$/services/utils';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { activatedSkillsQueryKey } from '$/hooks/hunt/useUserSkills';

const useActivateSkill = (): UseMutationResult<ActivatedSkill[], unknown, string> => {
    const { userAddress, requireSignature, publicKey } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache();

    return useMutation(
        async (skillId: string) => {
            const { signature, timestamp } = await requireSignature();

            return userService.activateSkill(userAddress, skillId, {
                publicKey,
                timestamp,
                signature,
            });
        },
        {
            onSuccess: () => invalidateQueryCache(activatedSkillsQueryKey(userAddress)),
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useActivateSkill;
