import { useMutation } from '@tanstack/react-query';

import { ICheat } from '$shared/types/hunt';

import useAuth from '$/hooks/useAuth';
import duckHuntService from '$/services/api/duck-hunt';
import { showErrorMessage } from '$/services/utils';

const useBlockUser = () => {
    const { requireSignature, publicKey } = useAuth();

    return useMutation({
        mutationFn: async ({ cheat, date }: { cheat: ICheat; date: string }): Promise<ICheat> => {
            const { signature, timestamp } = await requireSignature();

            return duckHuntService.blockUser({
                cheat,
                date,
                authSignature: { publicKey, signature, timestamp },
            });
        },
        onError: (e: Error) => {
            showErrorMessage(null, e?.message, e);
        },
    });
};

export default useBlockUser;
