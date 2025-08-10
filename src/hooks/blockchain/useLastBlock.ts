import { useQuery, UseQueryResult } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';
import type { ILastBlockHeader } from '$shared/types';

import helperService from '$/services/api/helper';

type UseLastBlockProps = { enabled?: boolean; refetchString?: { previous: string | number; current: string | number } };

export const lastBlockQueryKey = (ts = ''): string[] => ['blockchain-last-block', ts];

const useLastBlock = (options: UseLastBlockProps = {}): UseQueryResult<ILastBlockHeader> => {
    const { enabled = true, refetchString } = options;

    return useQuery({
        queryKey: lastBlockQueryKey(String(refetchString?.current)),
        queryFn: async () => helperService.getBlockchainLastBlockHeader(),
        staleTime: 30 * ONE_SECOND,
        enabled,
        placeholderData: (previousData) => previousData,
    });
};

export default useLastBlock;
