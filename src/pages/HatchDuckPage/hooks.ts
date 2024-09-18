import { useEffect, useState } from 'react';

import { type HatchingDuckParams, type ILastBlockHeader } from '$shared/types';
import { HatchingAnimalsParams } from '$shared/types/animals';

import useAuth from '$/hooks/useAuth';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import useHatchingDucks, { hatchingDucksQueryKey } from '$/hooks/duck/useHatchingDucks';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import { useBreedingDucks } from '$/hooks/animals/useBreeding';
import babyDuckService from '$/services/api/baby-duck';

interface PageData {
    hatchingDucks: HatchingDuckParams[] | undefined;
    breedingDucks: HatchingAnimalsParams[] | undefined;
    lastBlock: ILastBlockHeader | undefined | null;
    loading: boolean;
    updatePageData: () => void;
    refetchHatching: () => void;
    refetchBreeding: () => void;
}

// eslint-disable-next-line import/prefer-default-export
export const usePageData = (): PageData => {
    const { userAddress: address } = useAuth();
    const {
        data: hatchingDucks = [],
        isLoading: isHatchingDucksLoading,
        refetch: refetchHatching,
    } = useHatchingDucks(address);
    const {
        data: breedingDucks = [],
        isLoading: isBreedingDucksLoading,
        refetch: refetchBreeding,
        isRefetching,
    } = useBreedingDucks(address);
    const { data: lastBlock, isLoading: isLastBlockLoading } = useLastBlock({
        enabled: hatchingDucks.length + breedingDucks.length > 0,
    });
    const [ducks, setDucks] = useState<HatchingAnimalsParams[] | []>([]);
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

    useEffect(() => {
        if (isRefetching && ducks.length > 0) {
            setDucks([]);
        }

        if (ducks.length === 0 && !isBreedingDucksLoading && !isRefetching) {
            (async () => {
                const data = breedingDucks.map(async (duckling) => {
                    try {
                        await babyDuckService.fetchBabyDuckDetails(duckling.txId);
                    } catch (err) {
                        return duckling;
                    }
                });
                const ducks = await Promise.all(data);
                setDucks(ducks.filter((duck) => !!duck) as HatchingAnimalsParams[]);
            })();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isBreedingDucksLoading, breedingDucks, ducks, isRefetching]);

    return {
        hatchingDucks,
        breedingDucks: ducks,
        lastBlock,
        loading: isHatchingDucksLoading || isLastBlockLoading || isBreedingDucksLoading,
        updatePageData,
        refetchHatching,
        refetchBreeding,
    };
};
