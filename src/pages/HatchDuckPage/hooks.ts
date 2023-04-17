import type { HatchingDuckParams, ILastBlockHeader } from '$shared/types';

import useAuth from '$/hooks/useAuth';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useHatchingDucks, { hatchingDucksQueryKey } from '$/hooks/duck/useHatchingDucks';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';

interface PageData {
    hatchingDucks: HatchingDuckParams[] | undefined;
    lastBlock: ILastBlockHeader | undefined | null;
    loading: boolean;
    updatePageData: () => void;
}

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const { data: hatchingDucks = [], isLoading: isHatchingDucksLoading } = useHatchingDucks(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({ enabled: hatchingDucks.length > 0 });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        hatchingDucksQueryKey(address),
        ducksForBreedingQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    return {
        hatchingDucks,
        lastBlock,
        loading: isHatchingDucksLoading || isLastBlockLoading,
        updatePageData,
    };
};
