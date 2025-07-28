import { useMutation, UseMutationResult, useQueryClient } from 'react-query';

import { AdminEgg } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const deletedEggsQueryKey = (address: string): string[] => ['deleted-eggs', address];

const useDeletedEggs = (): UseMutationResult<AdminEgg[], unknown, addressId | string> => {
    const { requireSignature, publicKey } = useAuth();
    const queryClient = useQueryClient();

    return useMutation(
        async (userAddressOrDeviceId) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchDeletedEggs(userAddressOrDeviceId, { publicKey, signature, timestamp });
        },
        {
            onSuccess: async (_, userAddressOrDeviceId) =>
                queryClient.invalidateQueries(deletedEggsQueryKey(userAddressOrDeviceId)),
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useDeletedEggs;
