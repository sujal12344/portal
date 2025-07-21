import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const useCaughtEggsByMonth = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ from, to }: { from?: string; to?: string }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchCaughtEggsCalendar({
                from,
                to,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useCaughtEggsByMonth;
