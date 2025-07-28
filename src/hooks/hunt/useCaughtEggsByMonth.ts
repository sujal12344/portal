import { useMutation, UseMutationResult } from 'react-query';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';
import { AdminHuntCaughtEggsStatsForCalendar } from '$/types/duck';

const useCaughtEggsByMonth = (): UseMutationResult<
    AdminHuntCaughtEggsStatsForCalendar[],
    unknown,
    { from?: string; to?: string }
> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ from, to }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.fetchCaughtEggsCalendar({
                from,
                to,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        {
            onError: (e: Error) => {
                showErrorMessage(null, e?.message, e);
            },
        },
    );
};

export default useCaughtEggsByMonth;
