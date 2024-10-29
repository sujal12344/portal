import { useQuery, UseQueryResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import type { AdminUserWithEggs } from '$/types/duck';

export const useNotPaidUsersQueryKey = (): unknown[] => ['not-paid-users'];

const useNotPaidUsers = (): UseQueryResult<AdminUserWithEggs[]> => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery(
        useNotPaidUsersQueryKey(),
        async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchNotPaidUserWithDucks({
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            enabled: !!publicKey,
            refetchOnMount: false,
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useNotPaidUsers;
