import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { ONE_SECOND } from '$shared/constants';

import helperService from '$/services/api/helper';

type UseLastBlockProps = { enabled?: boolean; refetchString?: string | number };

export const lastBlockQueryKey = (ts = ''): string[] => ['blockchain-last-block', ts];

const useLastBlock = (options: UseLastBlockProps = {}) => {
    const { enabled = true, refetchString } = options;

    return useQuery({
        queryKey: lastBlockQueryKey(String(refetchString)),
        queryFn: async () => helperService.getBlockchainLastBlockHeader(),
        staleTime: 30 * ONE_SECOND,
        enabled,
        placeholderData: keepPreviousData,
    });
};

export default useLastBlock;
