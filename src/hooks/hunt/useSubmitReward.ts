import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const useSubmitReward = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ date }: { date: string }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.submitReward({
                date,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useSubmitReward;
