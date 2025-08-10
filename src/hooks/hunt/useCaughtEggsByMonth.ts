import { useMutation } from '@tanstack/react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { AdminHuntCaughtEggsStatsForCalendar } from '$/types/duck';

const useCaughtEggsByMonth = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({
            from,
            to,
        }: {
            from?: string;
            to?: string;
        }): Promise<AdminHuntCaughtEggsStatsForCalendar[]> => {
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
