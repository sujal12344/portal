import { useMemo, useRef } from 'react';

import { CollectiveFarmBalance } from '$shared/services/prices-and-balance';

import { useCollectiveFarmsBalance } from '$/hooks/farms';
import useWars from '$/hooks/wars/useWars';
import FarmsStatsService from '$/services/Wars/FarmsStatsService';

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

    const { isLoading: isWarsLoading, data: wars } = useWars();
    const { isLoading: isCollectiveFarmsBalanceLoading, data: farms = [] } = useCollectiveFarmsBalance();

    useMemo(() => {
        if (wars) {
            newFarms.current = farms.map((item) => {
                const { ducksCount, players } = FarmsStatsService.getFarmStats(item.contract, wars);

                return {
                    ...item,
                    warsStatistics: { players, ducksCount },
                };
            });
        }
    }, [farms, wars]);

    return {
        isLoading: isWarsLoading || isCollectiveFarmsBalanceLoading,
        farmsWithStats: newFarms.current,
    };
};

export default useCollectiveFarmsWithStats;
