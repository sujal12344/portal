import { useQuery, UseQueryResult } from 'react-query';

import { ONE_SECOND } from '$shared/constants';
import type { ILastBlockHeader } from '$shared/types';

import helperService from '$/services/api/helper';
import queryClient from '$/services/query-client';

type UseLastBlockProps = { enabled?: boolean; refetchString?: { previous: string | number; current: string | number } };

export const lastBlockQueryKey = (ts = ''): string[] => ['blockchain-last-block', ts];

const useLastBlock = (options: UseLastBlockProps = {}): UseQueryResult<ILastBlockHeader> => {
    const { enabled = true, refetchString } = options;

    return useQuery(
        lastBlockQueryKey(String(refetchString?.current)),
        async () => helperService.getBlockchainLastBlockHeader(),
        {
            staleTime: 30 * ONE_SECOND,
            enabled,
            keepPreviousData: true,
            placeholderData: () => {
                const queryData = queryClient.getQueryData(lastBlockQueryKey(String(refetchString?.previous)));
                return queryData;
            },
        },
    );
};

export default useLastBlock;
