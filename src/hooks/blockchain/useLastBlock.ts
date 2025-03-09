import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { ILastBlockHeader } from '$shared/types';

import helperService from '$/services/api/helper';

export const lastBlockQueryKey = (): string[] => ['blockchain-last-block'];

const useLastBlock = (options: { enabled?: boolean } = {}): UseQueryResult<ILastBlockHeader> => {
    const { enabled = true } = options;

    return useQuery(lastBlockQueryKey(), async () => helperService.getBlockchainLastBlockHeader(), {
        staleTime: 30 * ONE_SECOND,
        enabled,
    });
};

export default useLastBlock;
