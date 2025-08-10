import { useMutation } from '@tanstack/react-query';

import { activatedSkillsQueryKey } from '$/hooks/hunt/useUserSkills';
import useAuth from '$/hooks/useAuth';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import userService from '$/services/api/user';
import { showErrorMessage } from '$/services/utils';
import type { ActivatedSkill } from '$/types/hunt';

const useActivateSkill = () => {
    const { userAddress, requireSignature, publicKey } = useAuth();
    const invalidateQueryCache = useInvalidateQueryCache();

    return useMutation({
        mutationFn: async (skillId: string): Promise<ActivatedSkill[]> => {
            const { signature, timestamp } = await requireSignature();

            return userService.activateSkill(userAddress, skillId, {
                publicKey,
                timestamp,
                signature,
            });
        },
        onSuccess: async () => {
            await invalidateQueryCache(activatedSkillsQueryKey(userAddress));
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useActivateSkill;
