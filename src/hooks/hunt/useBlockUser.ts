import { useMutation, UseMutationResult } from 'react-query';

import { ICheat } from '$shared/types/hunt';

import duckHuntService from '$/services/api/duck-hunt';
import useAuth from '$/hooks/useAuth';
import { showErrorMessage } from '$/services/utils';

const useBlockUser = (): UseMutationResult<ICheat, unknown, { cheat: ICheat; date: string }> => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation(
        async ({ cheat, date }) => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.blockUser({
                cheat,
                date,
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

export default useBlockUser;
