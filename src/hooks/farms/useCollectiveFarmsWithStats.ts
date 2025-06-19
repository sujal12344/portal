import { useRef } from 'react';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { useCollectiveFarmsBalance } from '$/hooks/farms';

export type TFarmsWithStats = CollectiveFarmBalance & {
    warsStatistics?: {
        ducksCount: number;
        players: number;
    };
};

type TUseCollectiveFarms = {
    isLoading: boolean;
    farmsWithStats: TFarmsWithStats[];
};

const useCollectiveFarmsWithStats = (): TUseCollectiveFarms => {
    const newFarms = useRef<TFarmsWithStats[]>([]);

    const { isLoading: isCollectiveFarmsBalanceLoading, data: farms = [] } = useCollectiveFarmsBalance();

    return {
        isLoading: isCollectiveFarmsBalanceLoading,
        farmsWithStats: newFarms.current,
    };
};

export default useCollectiveFarmsWithStats;
