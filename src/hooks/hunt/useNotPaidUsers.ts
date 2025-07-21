import { useQuery } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const useNotPaidUsersQueryKey = (): unknown[] => ['not-paid-users'];

const useNotPaidUsers = () => {
    const { requireSignature, publicKey } = useAuth();

    return useQuery({
        queryKey: useNotPaidUsersQueryKey(),
        queryFn: async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchNotPaidUserWithDucks({
                authSignature: { publicKey, signature, timestamp },
            });
        },
        enabled: !!publicKey,
        refetchOnMount: false,
        throwOnError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
            return false;
        },
    });
};

export default useNotPaidUsers;
