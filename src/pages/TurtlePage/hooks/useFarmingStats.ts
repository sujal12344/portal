/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useState } from 'react';
import { useQuery } from 'react-query';

import TurtlesFarmingService from '$/services/api/turtles-farming';
import useAuth from '$/hooks/useAuth';
import useEffectiveCallback from '$/hooks/useEffectiveCallback';

export const farmingStatsQueryKey = (): string[] => ['farming-stats'];

// eslint-disable-next-line import/prefer-default-export
export const useFarmingStats = (): {
    balance: { tokenValue: number };
    userShare: number;
    availableToClaim: number;
    alreadyClaimed: number;
    refetch: () => void;
} => {
    const { userAddress, isAuth } = useAuth();

    const [balance, setBalance] = useState<{ tokenValue: number }>({ tokenValue: 0 });
    const [userShare, setUserShare] = useState<number>(0);
    const [availableToClaim, setAvailableToClaim] = useState<number>(0);
    const [alreadyClaimed, setAlreadyClaimed] = useState<number>(0);

    const [poolState, setPoolState] = useState<Map<string, any>>(new Map());
    const [blockchainBalances, setBlockchainBalances] = useState<Map<string, any>>(new Map());

    const downloadBlockchainBalances = useEffectiveCallback(async () => {
        const data = await TurtlesFarmingService.getBlockchainBalances();
        const dataMap = new Map();
        data.forEach((kv: any) => {
            dataMap.set(kv.assetId, kv.balance);
        });
        setBlockchainBalances(dataMap);
    });

    //TOOD; this is weird ass shit clean it
    const downloadPoolState = useEffectiveCallback(async () => {
        const data = await TurtlesFarmingService.getState();
        const dataMap = new Map();
        const globalBalances: Array<{ key: string; value: number }> = [];
        // let globalEarnings = 0;

        data.forEach((kv) => {
            dataMap.set(kv.key, kv.value);
            if (kv.key === 'total_staked') {
                console.log('kak3', kv, kv.value);
                globalBalances.push(kv);
                setBalance({ tokenValue: kv.value });
            }
            // if (kv.key === 'global_earnings') {
            //     globalEarnings = kv.value;
            // }
        });

        setPoolState(dataMap);

        if (isAuth) {
            const alreadyClaimed = dataMap.get(`${userAddress}_claimed`) ?? 0;
            setUserShare((dataMap.get(`total_staked_${userAddress}`) ?? 0) / (dataMap.get(`total_staked`) ?? 1));
            setAlreadyClaimed(alreadyClaimed);
        }
    });

    const calculateTokenAvailableReward = () => {
        const currentInterest = poolState.get('global_lastCheck_interest');
        const lastCheckInterest = poolState.get(`${userAddress}_lastCheck_interest`);
        const stakedAmount = poolState.get(`total_staked_${userAddress}`);
        const Scale = 100000000;
        const reward = lastCheckInterest > 0 ? ((currentInterest - lastCheckInterest) * stakedAmount) / Scale : 0;
        return reward;
    };

    const calculateTotalRewardValue = useEffectiveCallback(() => {
        const reward = calculateTokenAvailableReward();

        return Math.floor(reward * 100) / 100;
    });

    const fetchData = useEffectiveCallback(async () => {
        await Promise.all([downloadPoolState(), downloadBlockchainBalances()]);
    });

    useQuery(farmingStatsQueryKey(), () => fetchData(), { staleTime: 40000, refetchInterval: 30000 });

    useEffect(() => {
        const availableToClaim = calculateTotalRewardValue();
        setAvailableToClaim(availableToClaim);
    }, [calculateTotalRewardValue, balance, blockchainBalances]);

    return { balance, userShare, refetch: fetchData, availableToClaim, alreadyClaimed };
};
