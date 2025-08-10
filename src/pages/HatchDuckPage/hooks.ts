import { useEffect, useState } from 'react';

import { HatchingDuckParamsNew, type ILastBlockHeader } from '$shared/types';
import { HatchingAnimalsParamsNew } from '$shared/types/animals';

import { useBreedingDucks } from '$/hooks/animals/useBreeding';
import { userEGGBalanceQueryKey, userWavesBalanceQueryKey } from '$/hooks/balances';
import useLastBlock, { lastBlockQueryKey } from '$/hooks/blockchain/useLastBlock';
import { ducksForBreedingQueryKey } from '$/hooks/duck/useDucksForBreeding';
import useHatchingDucks, { hatchingDucksQueryKey } from '$/hooks/duck/useHatchingDucks';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';
import useInvalidateQueryCache from '$/hooks/useInvalidateQueryCache';
import babyDuckService from '$/services/api/baby-duck';

interface PageData {
    hatchingDucks: HatchingDuckParamsNew[] | undefined;
    breedingDucks: HatchingAnimalsParamsNew[] | undefined;
    lastBlock: ILastBlockHeader | undefined | null;
    loading: boolean;
    updatePageData: () => void;
    refetchHatching: () => void;
    refetchBreeding: () => void;
}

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
    const [ducks, setDucks] = useState<HatchingAnimalsParamsNew[]>([]);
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
                const data = await Promise.all(
                    breedingDucks.map(async (duckling) => {
                        try {
                            await babyDuckService.fetchBabyDuckDetails(duckling.txId);
                        } catch (err) {
                            return duckling;
                        }
                    }),
                );
                setDucks(data.filter((duck): duck is HatchingAnimalsParamsNew => !!duck));
            })();
        }
    }, [isBreedingDucksLoading, isRefetching, breedingDucks, ducks.length]);

    const typedHatchingDucks = hatchingDucks as HatchingDuckParamsNew[];

    return {
        hatchingDucks: typedHatchingDucks,
        breedingDucks: ducks,
        lastBlock,
        loading: isHatchingDucksLoading || isLastBlockLoading || isBreedingDucksLoading,
        updatePageData,
        refetchHatching,
        refetchBreeding,
    };
};
