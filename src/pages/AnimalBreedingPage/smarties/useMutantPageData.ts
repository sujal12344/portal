import { ILastBlockHeader } from '$shared/types';
import { BreedingMutantParams } from '$shared/types/mutants';

import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useBreedingMutants, { breedingMutantsQueryKey } from '$/hooks/mutant/useBreedingMutants';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';

interface PageData {
    breedingMutants: BreedingMutantParams[] | undefined;
    lastBlock: ILastBlockHeader;
    loading: boolean;
    updatePageData: () => void;
    refetchBreeding: () => void;
}

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const {
        data: breedingMutants = [],
        isLoading: isBreedingMutantsLoading,
        refetch: refetchBreeding,
    } = useBreedingMutants(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({
        enabled: breedingMutants.length > 0,
    });
    const invalidateQueryCache = useInvalidateQueryCache(
        lastBlockQueryKey(),
        breedingMutantsQueryKey(address),
        userWavesBalanceQueryKey(address),
        userEGGBalanceQueryKey(address),
    );

    const updatePageData = useEffectiveCallback(async () => {
        await invalidateQueryCache();
    });

    return {
        breedingMutants,
        lastBlock: lastBlock as ILastBlockHeader,
        loading: isLastBlockLoading || isBreedingMutantsLoading,
        refetchBreeding,
        updatePageData,
    };
};
