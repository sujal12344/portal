import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const useNotPaidUsersQueryKey = (): unknown[] => ['not-paid-users'];

const useNotPaidUsers = () => {
    const { requireSignature, publicKey } = useAuth();

    const queryResult = useQuery({
        queryKey: useNotPaidUsersQueryKey(),
        queryFn: async () => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchNotPaidUserWithDucks({
                authSignature: { publicKey, signature, timestamp },
            });
        },
        enabled: !!publicKey,
        refetchOnMount: false,
    });

    // Handling errors manually
    useEffect(() => {
        if (queryResult.error) {
            showErrorMessage(null, queryResult.error.message, queryResult.error);
        }
    }, [queryResult.error]);

    return queryResult;
};

export default useNotPaidUsers;
