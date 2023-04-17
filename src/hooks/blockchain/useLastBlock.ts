import { useQuery, UseQueryResult } from 'react-query';

import type { ILastBlockHeader } from '$shared/types';
import { ONE_SECOND } from '$shared/constants';

import helperService from '$/services/api/helper';

export const lastBlockQueryKey = (): string[] => ['blockchain-last-block'];

const useLastBlock = (options: { enabled?: boolean } = {}): UseQueryResult<ILastBlockHeader> => {
    const { enabled = true } = options;

    return useQuery(lastBlockQueryKey(), () => helperService.getBlockchainLastBlockHeader(), {
        staleTime: 10 * ONE_SECOND,
        enabled,
        refetchInterval: 10 * ONE_SECOND,
    });
};

export default useLastBlock;
